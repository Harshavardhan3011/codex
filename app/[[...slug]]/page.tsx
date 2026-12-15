import { notFound, redirect } from "next/navigation";
import { ApplicationPage } from "../../components/application/ApplicationPage";
import { TrackApplication } from "../../components/application/TrackApplication";
import { DomainCards } from "../../components/domains/DomainCards";
import { DomainPage } from "../../components/domains/DomainPage";
import { HomePage } from "../../components/home/HomePage";
import { PageContainer } from "../../components/layout/PageContainer";
import { PublicLayout } from "../../components/layout/PublicLayout";
import type { LiveBatch, LivePolicies } from "../../types/admissions";
import { domains } from "../../config/domains.config";
import { applicationMode, livePolicies } from "../../services/server/config";
import { publicAdmissions } from "../../services/server/admissions";
import { Button, Title } from "../../components/ui/primitives";
import { info } from "../../config/information.config";
import { resolveRoute } from "../../lib/routes";

export const dynamic = "force-dynamic";

export default async function Page({
  params,
}: {
  params: Promise<{ slug?: string[] }>;
}) {
  const { slug = [] } = await params;
  const route = resolveRoute(slug);
  if (!route) notFound();
  // Applicant accounts will be provisioned by the admin. Public visitors use reference IDs.
  if (route.kind === "dashboard" || route.kind === "auth") redirect("/track");

  const mode = applicationMode();

  async function publicContent() {
    if (!route) return null;
    switch (route.kind) {
      case "home":
        return <HomePage preview={mode === "preview"} />;
      case "domain":
        {
          const admission = mode === "live" ? await publicAdmissions(route.domain.code).catch(() => null) : null;
          if (admission && !admission.visible) notFound();
          return <DomainPage domain={route.domain} preview={mode === "preview"} batches={admission?.batches ?? []} />;
        }
      case "application": {
        if (mode === "preview") return <ApplicationPage key={route.domain.code} domain={route.domain} />;
        let batches: LiveBatch[] = [];
        let policies: LivePolicies | undefined;
        let domain = route.domain;
        if (mode === "live") {
          try {
            policies = livePolicies();
            const live = await publicAdmissions(domain.code);
            batches = live.batches;
            if (live.questions) domain = { ...domain, questions: live.questions };
          } catch { /* fail closed */ }
        }
        return batches?.length && policies
          ? <ApplicationPage key={route.domain.code} domain={domain} batches={batches} policies={policies} />
          : <PageContainer><Title title="Applications are unavailable">There is no open batch accepting applications for this track right now.</Title><Button href="/track">Track an existing application</Button></PageContainer>;
      }
      case "domains":
      case "apply": {
        const visibility = mode === "live" ? await Promise.all(domains.map(domain => publicAdmissions(domain.code).catch(() => null))) : null;
        const visible = visibility ? domains.filter((_, index) => visibility[index]?.visible) : domains;
        return (
          <PageContainer>
            <Title
              title={
                route.kind === "apply"
                  ? "Choose a track to apply"
                  : "Find your internship track"
              }
            >
              Compare what you’ll learn across five remote tech tracks.
            </Title>
            <DomainCards intent={route.kind === "apply" ? "apply" : "explore"} items={visible} />
          </PageContainer>
        );
      }
      case "track":
        return <TrackApplication mode={mode} />;
      case "information": {
        const page = info[route.page];
        return (
          <PageContainer>
            <Title title={page.title}>{page.intro}</Title>
            <div className="info-grid">
              {page.items.map(([title, text]) => (
                <article className="panel" key={title}>
                  <h2>{title}</h2>
                  <p>{text}</p>
                </article>
              ))}
            </div>
          </PageContainer>
        );
      }
    }
  }

  return <PublicLayout>{await publicContent()}</PublicLayout>;
}

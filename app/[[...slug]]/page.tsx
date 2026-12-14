import { notFound } from "next/navigation";
import { ApplicationPage } from "../../components/application/ApplicationPage";
import { Auth } from "../../components/authentication/AuthPage";
import { DashboardPage } from "../../components/dashboard/DashboardPage";
import { DomainCards } from "../../components/domains/DomainCards";
import { DomainPage } from "../../components/domains/DomainPage";
import { HomePage } from "../../components/home/HomePage";
import { PageContainer } from "../../components/layout/PageContainer";
import { PublicLayout } from "../../components/layout/PublicLayout";
import { Button, Title } from "../../components/ui/primitives";
import { info } from "../../config/information.config";
import { resolveRoute } from "../../lib/routes";

export default async function Page({
  params,
}: {
  params: Promise<{ slug?: string[] }>;
}) {
  const { slug = [] } = await params;
  const route = resolveRoute(slug);
  if (!route) notFound();
  if (route.kind === "dashboard")
    return <DashboardPage section={route.section} />;

  function publicContent() {
    if (!route) return null;
    switch (route.kind) {
      case "home":
        return <HomePage />;
      case "domain":
        return <DomainPage domain={route.domain} />;
      case "application":
        return (
          <ApplicationPage key={route.domain.code} domain={route.domain} />
        );
      case "auth":
        return <Auth key={route.mode} mode={route.mode} />;
      case "domains":
      case "apply":
        return (
          <PageContainer>
            <Title
              title={
                route.kind === "apply"
                  ? "Select your application domain"
                  : "Internship domains"
              }
            />
            <DomainCards />
          </PageContainer>
        );
      case "track":
        return (
          <PageContainer>
            <Title title="Track your application">
              View your local demo application in the applicant dashboard.
            </Title>
            <div className="actions">
              <Button href="/dashboard">Open demo dashboard</Button>
              <Button secondary href="/login">
                Sign in
              </Button>
            </div>
          </PageContainer>
        );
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

  return <PublicLayout>{publicContent()}</PublicLayout>;
}

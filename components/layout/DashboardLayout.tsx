import Link from "next/link";
import type { ReactNode } from "react";
import { modules, type DashboardSection } from "../../config/dashboard.config";
import { Badge, Button, Title } from "../ui/primitives";
import { Brand } from "./Brand";
import { MotionMain } from "./MotionMain";
import { Breadcrumb } from "./Breadcrumb";

export function DashboardSidebar({ section }: { section: DashboardSection }) {
  return (
    <aside className="sidebar">
      <Brand />
      <nav aria-label="Applicant workspace">
        {modules.map(([slug, label]) => (
          <Link
            key={slug}
            className={slug === section ? "selected" : undefined}
            aria-current={slug === section ? "page" : undefined}
            href={slug ? "/dashboard/" + slug : "/dashboard"}
          >
            {label}
          </Link>
        ))}
      </nav>
      <Link className="side-exit" href="/">
        Public website
      </Link>
    </aside>
  );
}

export function DashboardHeader({
  title,
  overview,
}: {
  title: string;
  overview: boolean;
}) {
  return (
    <div className="dash-top">
      {overview ? (
        <span>Applicant workspace</span>
      ) : (
        <Breadcrumb
          href="/dashboard"
          label="Applicant workspace"
          current={title}
        />
      )}
      <Badge>Local preview</Badge>
    </div>
  );
}

export function DashboardLayout({
  section,
  title,
  applicant,
  action,
  children,
}: {
  section: DashboardSection;
  title: string;
  applicant?: string;
  action?: { href: string; label: string };
  children: ReactNode;
}) {
  return (
    <div className="dashboard">
      <DashboardSidebar section={section} />
      <MotionMain className="dash-main">
        <DashboardHeader title={title} overview={!section} />
        <div className="dash-heading">
          <Title
            title={
              section
                ? title
                : applicant
                  ? "Welcome, " + applicant
                  : "Your application hub"
            }
          />
          {action && <Button href={action.href}>{action.label}</Button>}
        </div>
        <div className="dashboard-content">{children}</div>
      </MotionMain>
    </div>
  );
}

import { site } from "../../config/site.config";
import { stages } from "../../config/selection.config";
import { catalog } from "../../services/catalog";
import { getAdmissions } from "../../services/admissions";
import { DomainCards } from "../domains/DomainCards";
import { PageContainer } from "../layout/PageContainer";
import { Button } from "../ui/primitives";

export function ProgramStats() {
  const stats = [
    [catalog.listDomains().length, "Internship domains"],
    [site.durationMonths, "Months"],
    [stages.length, "Selection stages"],
    [site.mode, "Internship mode"],
  ];
  return (
    <section className="stat-strip" aria-label="Program statistics">
      <div className="wrap stats">
        {stats.map(([value, label]) => (
          <div key={label}>
            <strong>{value}</strong>
            <span>{label}</span>
          </div>
        ))}
      </div>
    </section>
  );
}
export function AdmissionAnnouncement() {
  return getAdmissions().previewEnabled ? (
    <div className="wrap">
      <p className="notice admission-notice">
        Live admissions haven’t opened. You can try the demo with fictional details.
      </p>
    </div>
  ) : null;
}
export function InternshipDomains() {
  return (
    <PageContainer id="internship-domains">
      <div className="section-head">
        <div>
          <h2>Find your next challenge.</h2>
          <p>Five tracks. Explore the tools and skills you’ll practice in each.</p>
        </div>
      </div>
      <DomainCards />
    </PageContainer>
  );
}
export function SelectionProcess() {
  return (
    <PageContainer>
      <div className="section-head">
        <div>
          <h2>Know what comes next.</h2>
          <p>See each stage, from choosing a track to onboarding.</p>
        </div>
        <Button secondary href="/selection-process">
          View the selection process
        </Button>
      </div>
      <div className="stage-grid">
        {stages.map((stage, index) => (
          <div key={stage}>
            <span>{index + 1}</span>
            <strong>{stage}</strong>
          </div>
        ))}
      </div>
    </PageContainer>
  );
}
export function ApplicationCallToAction() {
  return (
    <PageContainer>
      <div className="cta">
        <h2>Take the application for a test drive.</h2>
        <p>Choose a track and walk through the seven-step demo.</p>
        <Button href="/apply">Start a demo application</Button>
      </div>
    </PageContainer>
  );
}

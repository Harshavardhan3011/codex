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
        Live admissions are unavailable. You can explore the application with
        fictional details.
      </p>
    </div>
  ) : null;
}
export function InternshipDomains() {
  return (
    <PageContainer>
      <div className="section-head">
        <h2>Internship domains</h2>
      </div>
      <DomainCards />
    </PageContainer>
  );
}
export function SelectionProcess() {
  return (
    <PageContainer>
      <div className="section-head">
        <h2>Selection process</h2>
        <Button secondary href="/selection-process">
          View requirements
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
        <h2>Try the application</h2>
        <p>Choose an internship domain to open its demo form.</p>
        <Button href="/apply">Choose a domain</Button>
      </div>
    </PageContainer>
  );
}

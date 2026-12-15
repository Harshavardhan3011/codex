import { site } from "../../config/site.config";
import { formatFee, totalFee } from "../../config/fees.config";
import { admissionAction, getAdmissions } from "../../services/admissions";
import { catalog } from "../../services/catalog";
import type { LiveBatch } from "../../types/admissions";
import type { Domain } from "../../types/application";
import { Breadcrumb } from "../layout/Breadcrumb";
import { PageContainer } from "../layout/PageContainer";
import { Badge, Button, Title } from "../ui/primitives";

export function Curriculum({ domain }: { domain: Domain }) {
  return (
    <>
      <h2 className="subheading">Technologies and curriculum</h2>
      <div className="curriculum">
        {domain.curriculum.map((topic) => (
          <div key={topic}>{topic}</div>
        ))}
      </div>
    </>
  );
}

export function LearningExperience() {
  return (
    <>
      <h2 className="subheading">Learning experience</h2>
      <dl className="panel">
        <dt>Learning outcomes</dt>
        <dd>Practice the technical skills in the domain curriculum.</dd>
        <dt>Practical projects</dt>
        <dd>Project requirements will be announced with each batch.</dd>
        <dt>Eligibility</dt>
        <dd>Requirements vary by domain and batch.</dd>
        <dt>Mentorship</dt>
        <dd>Assignments have yet to be announced.</dd>
      </dl>
    </>
  );
}

export function ApplyButton({ domain }: { domain: Domain }) {
  const { status, previewEnabled } = getAdmissions();
  const action = admissionAction(status, domain.code);
  return (
    <div>
      {action.href ? (
        <Button href={action.href}>{action.label}</Button>
      ) : (
        <Badge>{action.label}</Badge>
      )}
      {previewEnabled && !action.href && (
        <div className="actions">
          <Button href={"/apply/" + domain.code}>
            Try the demo application
          </Button>
        </div>
      )}
    </div>
  );
}

export function DomainAdmissions({ domain }: { domain: Domain }) {
  const [batch] = catalog.listBatches();
  return (
    <aside className="panel sticky">
      <h2>Admission details</h2>
      <dl>
        <dt>Duration</dt>
        <dd>{site.durationMonths} months</dd>
        <dt>Mode</dt>
        <dd>{site.mode}</dd>
        <dt>Available batches</dt>
        <dd>{batch.dates}</dd>
        <dt>Seats</dt>
        <dd>Not announced</dd>
        <dt>Application deadline</dt>
        <dd>Not announced</dd>
        <dt>Proposed fee</dt>
        <dd>{formatFee(totalFee)} after selection</dd>
      </dl>
      <ApplyButton domain={domain} />
    </aside>
  );
}
export function DomainPage({ domain, preview = true, batches = [] }: { domain: Domain; preview?: boolean; batches?: LiveBatch[] }) {
  return (
    <PageContainer>
      <Breadcrumb href="/domains" label="All domains" />
      <div className="detail-grid">
        <div>
          <Title title={domain.name}>{domain.description}</Title>
          <Curriculum domain={domain} />
          <LearningExperience />
        </div>
        {preview ? <DomainAdmissions domain={domain} /> : <aside className="panel sticky"><h2>Live admissions</h2>
          {batches.length ? <><ul>{batches.map(batch => <li key={batch.id}>{batch.name} · {formatFee(batch.feeMinor / 100)} · {batch.seatsRemaining} seats available · Closes {batch.closesAt.slice(0, 10)}</li>)}</ul><Button href={"/apply/" + domain.code}>Apply now</Button></> : <p>No open batches are currently available.</p>}
        </aside>}
      </div>
    </PageContainer>
  );
}

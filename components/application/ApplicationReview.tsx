import type { StepProps } from "./StepFields";

export function ApplicationDetails({
  domain,
  values,
}: {
  domain?: string;
  values: Record<string, string>;
}) {
  return (
    <dl className="review-list">
      <dt>Domain</dt>
      <dd>{domain ?? "Unknown"}</dd>
      {Object.entries(values)
        .filter(([, value]) => value)
        .map(([name, value]) => (
          <div key={name}>
            <dt>{name}</dt>
            <dd>{value}</dd>
          </div>
        ))}
    </dl>
  );
}

export function ApplicationReview({ domain, values, demo = true }: StepProps & { demo?: boolean }) {
  return (
    <>
      <ApplicationDetails domain={domain.name} values={values} />
      {demo && <label className="check">
        <input type="checkbox" required /> I understand that this demo saves my
        application in this browser only.
      </label>}
    </>
  );
}

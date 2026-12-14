import type { ReactNode } from "react";
export function Details({
  rows,
}: {
  rows: readonly (readonly [string, ReactNode])[];
}) {
  return (
    <div className="panel">
      <dl className="review-list">
        {rows.map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

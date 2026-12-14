import type { ReactNode } from "react";

export function Alert({
  children,
  error = false,
}: {
  children: ReactNode;
  error?: boolean;
}) {
  return (
    <p className={error ? "error" : "notice"} role={error ? "alert" : "status"}>
      {children}
    </p>
  );
}

export function EmptyState({ children }: { children: ReactNode }) {
  return <p className="muted">{children}</p>;
}

export function Skeleton({ label }: { label: string }) {
  return (
    <p role="status" aria-busy="true" className="notice">
      {label}
    </p>
  );
}

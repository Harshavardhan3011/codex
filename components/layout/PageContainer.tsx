import type { ReactNode } from "react";

export function PageContainer({ children, id }: { children: ReactNode; id?: string }) {
  return <section className="wrap section" id={id}>{children}</section>;
}

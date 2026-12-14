import Link from "next/link";
import type { ReactNode } from "react";
import { Arrow } from "./icons";
export function Button({
  href,
  children,
  secondary = false,
}: {
  href: string;
  children: ReactNode;
  secondary?: boolean;
}) {
  return (
    <Link className={`button ${secondary ? "secondary" : ""}`} href={href}>
      {children}
      <Arrow />
    </Link>
  );
}
export function Badge({ children }: { children: ReactNode }) {
  return (
    <span className="badge">
      <i />
      {children}
    </span>
  );
}
export function Title({
  title,
  children,
}: {
  eyebrow?: string;
  title: string;
  children?: ReactNode;
}) {
  return (
    <div className="section-title">
      <h1>{title}</h1>
      {children && <p>{children}</p>}
    </div>
  );
}

import { modules, type DashboardSection } from "../config/dashboard.config";
import { findDomain } from "../config/domains.config";
import { info } from "../config/information.config";
import { authRoutes, type AuthMode } from "../config/navigation.config";
import type { Domain } from "../types/application";

type Route =
  | { kind: "home" | "domains" | "apply" | "track" }
  | { kind: "information"; page: string }
  | { kind: "domain" | "application"; domain: Domain }
  | { kind: "auth"; mode: AuthMode }
  | { kind: "dashboard"; section: DashboardSection };

export function resolveRoute(path: string[]): Route | null {
  const [page, sub] = path;
  if (path.length === 0) return { kind: "home" };
  if (path.length > 2) return null;
  if (page === "dashboard") {
    const module = modules.find(([slug]) => slug === (sub ?? ""));
    return module ? { kind: "dashboard", section: module[0] } : null;
  }
  if (page === "domains" || page === "apply") {
    if (sub === undefined) return { kind: page };
    const domain = findDomain(sub);
    return domain
      ? { kind: page === "domains" ? "domain" : "application", domain }
      : null;
  }
  if (sub !== undefined) return null;
  if (page === "track") return { kind: "track" };
  const auth = authRoutes.find((mode) => mode === page);
  if (auth) return { kind: "auth", mode: auth };
  return Object.prototype.hasOwnProperty.call(info, page)
    ? { kind: "information", page }
    : null;
}

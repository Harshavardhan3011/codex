import Link from "next/link";
import { site } from "../../config/site.config";
import { catalog } from "../../services/catalog";
import type { Domain } from "../../types/application";
import { Arrow } from "../ui/icons";

export function DomainCard({ domain, intent = "explore" }: { domain: Domain; intent?: "explore" | "apply" }) {
  return (
    <article className="domain-card">
      <div className="card-top">
        <span className="muted mono">{domain.code.toUpperCase()}</span>
      </div>
      <h3>{domain.name}</h3>
      <p>{domain.description}</p>
      <Technologies topics={domain.curriculum.slice(0, 3)} />
      <div className="card-bottom">
        <span>
          {site.durationMonths} months · {site.mode}
        </span>
        <Link
          href={(intent === "apply" ? "/apply/" : "/domains/") + domain.code}
          aria-label={(intent === "apply" ? "Apply for " : "Explore ") + domain.name}
        >
          {intent === "apply" ? "Use this track" : "View track"} <Arrow />
        </Link>
      </div>
    </article>
  );
}
export function Technologies({ topics }: { topics: string[] }) {
  return (
    <div className="tag-row">
      {topics.map((topic) => (
        <span key={topic}>{topic}</span>
      ))}
    </div>
  );
}
export function DomainCards({ intent = "explore", items = catalog.listDomains() }: { intent?: "explore" | "apply"; items?: Domain[] }) {
  return (
    <div className="domain-grid">
      {items.map((domain) => (
        <DomainCard key={domain.code} domain={domain} intent={intent} />
      ))}
    </div>
  );
}

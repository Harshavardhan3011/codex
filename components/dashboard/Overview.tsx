import Link from "next/link";
import { Timeline } from "./ApplicationProgress";
import { Badge } from "../ui/primitives";
import type { DashboardContext } from "./types";

export function Overview({ draft, domain, submitted }: DashboardContext) {
  const stats = [
    ["Application ID", draft?.id || "Not submitted"],
    ["Selected domain", domain?.code.toUpperCase() || "Not selected"],
    ["Current stage", submitted ? "Eligibility review" : "Application"],
    ["Payment", "Locked"],
  ];
  return (
    <>
      <div className="dash-stats">
        {stats.map(([name, value]) => (
          <div className="panel" key={name}>
            <span className="muted">{name}</span>
            <h3>{value}</h3>
          </div>
        ))}
      </div>
      <div className="panel">
        <div className="card-top">
          <h2>Application progress</h2>
          <Badge>{submitted ? "Demo submission saved" : "Not submitted"}</Badge>
        </div>
        <Timeline submitted={submitted} />
      </div>
      <div className="dash-stats two">
        <div className="panel">
          <h3>Pending actions</h3>
          <p>
            {submitted
              ? "Your demo application is saved in this browser."
              : "Choose your domain and finish your application."}
          </p>
          <Link className="text-link" href="/dashboard/application">
            View application
          </Link>
        </div>
        <div className="panel">
          <h3>Upcoming assessment</h3>
          <p>Assessment availability depends on your application stage.</p>
          <Link className="text-link" href="/dashboard/assessments">
            View assessments
          </Link>
        </div>
      </div>
    </>
  );
}

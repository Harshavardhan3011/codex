import { Button } from "../ui/primitives";
import type { DashboardContext } from "./types";

export function InternshipDomain({ domain }: DashboardContext) {
  return (
    <div className="panel">
      <h2>{domain?.name ?? "No domain selected"}</h2>
      <p>{domain?.description}</p>
      <Button href={domain ? "/domains/" + domain.code : "/domains"}>
        View domain
      </Button>
    </div>
  );
}

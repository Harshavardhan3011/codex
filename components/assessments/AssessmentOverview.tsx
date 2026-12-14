import { workspace } from "../../services/workspace";
import { Details } from "../ui/Details";

export function AssessmentOverview() {
  const result = workspace.assessment();
  return (
    <Details
      rows={[
        [
          "Technical assessment",
          result.status === "unavailable" ? result.message : "Available",
        ],
        ["Timer and attempts", "Unavailable in this preview"],
      ]}
    />
  );
}

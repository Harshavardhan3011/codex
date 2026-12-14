import { workspace } from "../../services/workspace";
import { Details } from "../ui/Details";

export function AssessmentResults() {
  const result = workspace.assessmentResult();
  return (
    <Details
      rows={[
        [
          "Result",
          result.status === "unavailable" ? result.message : "Available",
        ],
      ]}
    />
  );
}

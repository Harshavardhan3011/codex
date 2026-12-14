import { workspace } from "../../services/workspace";
import { Details } from "../ui/Details";

export function InterviewOverview() {
  const result = workspace.interview();
  return (
    <Details
      rows={[
        [
          "Interview",
          result.status === "unavailable" ? result.message : "Available",
        ],
        ["Meeting link", "Not available"],
      ]}
    />
  );
}

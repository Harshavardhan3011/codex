import { workspace } from "../../services/workspace";
import { Details } from "../ui/Details";

export function SelectionStatus() {
  const result = workspace.selection();
  return (
    <Details
      rows={[
        [
          "Decision",
          result.status === "unavailable" ? result.message : "Available",
        ],
      ]}
    />
  );
}

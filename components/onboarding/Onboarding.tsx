import { workspace } from "../../services/workspace";
import { Details } from "../ui/Details";

export function Onboarding() {
  const result = workspace.onboarding();
  return (
    <Details
      rows={[
        [
          "Intern account",
          result.status === "unavailable" ? result.message : "Available",
        ],
        ["Next action", "Complete selection and onboarding"],
      ]}
    />
  );
}

import { Details } from "../ui/Details";
import { demoBatch } from "../../config/batches.config";

export function BatchDetails() {
  return (
    <Details
      rows={[
        ["Batch", demoBatch.label],
        ["Start / end date", demoBatch.dates],
        ["Mentor", demoBatch.mentor],
      ]}
    />
  );
}

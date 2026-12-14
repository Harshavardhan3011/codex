import { workspace } from "../../services/workspace";
import { Details } from "../ui/Details";

export function OfferLetter() {
  const result = workspace.offerLetter();
  return (
    <Details
      rows={[
        [
          "Offer letter",
          result.status === "unavailable" ? result.message : "Available",
        ],
      ]}
    />
  );
}

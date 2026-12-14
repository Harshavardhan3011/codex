import { workspace } from "../../services/workspace";
import { Details } from "../ui/Details";
import { feeRows } from "../../config/fees.config";

export function Payments() {
  const result = workspace.payment();
  return (
    <Details
      rows={[
        ...feeRows(),
        [
          "Payment status",
          result.status === "unavailable" ? result.message : "Available",
        ],
      ]}
    />
  );
}

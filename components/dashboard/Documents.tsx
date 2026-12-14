import { Details } from "../ui/Details";
import { resumeField } from "../../schemas/application";
import type { DashboardContext } from "./types";

export function Documents({ draft }: DashboardContext) {
  return (
    <Details
      rows={[
        ["Resume PDF", draft?.values[resumeField] || "Not uploaded"],
        ["Storage", "Filename only"],
      ]}
    />
  );
}

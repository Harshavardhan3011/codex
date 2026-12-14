import { ApplicantDetails } from "./MyApplication";
import type { DashboardContext } from "./types";

export function Profile(props: DashboardContext) {
  return <ApplicantDetails {...props} title="Profile details" />;
}

import { Details } from "../ui/Details";
import { previewNotifications } from "../../services/notifications";
import { applicationNotice } from "../../config/notifications.config";
import type { DashboardContext } from "./types";

export function Notifications({ submitted }: DashboardContext) {
  return (
    <Details
      rows={[
        [
          "Application acknowledgement",
          previewNotifications(submitted)[0]?.message ??
            applicationNotice.empty,
        ],
      ]}
    />
  );
}

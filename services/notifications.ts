import { applicationNotice } from "../config/notifications.config";
import type { Notification } from "../types/workspace";

export function previewNotifications(
  submitted: boolean,
): readonly Notification[] {
  return submitted
    ? [
        {
          id: "local-submission",
          message: applicationNotice.saved,
          read: false,
        },
      ]
    : [];
}

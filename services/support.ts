import { site } from "../config/site.config";
import { validateSupport } from "../schemas/support";

export function submitSupportPreview(subject: string, message: string) {
  return (
    validateSupport(subject, message) ??
    "Online support is unavailable in this preview. Email " +
      site.supportEmail +
      "."
  );
}

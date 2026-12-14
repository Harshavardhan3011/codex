import {
  admissions,
  admissionLabels,
  type AdmissionStatus,
} from "../config/admissions.config";

export function admissionAction(status: AdmissionStatus, domain: string) {
  const href =
    status === "OPEN"
      ? "/apply/" + domain
      : status === "ALREADY_APPLIED"
        ? "/track"
        : status === "ENROLLED"
          ? "https://intern.codxa-agency.online"
          : undefined;
  return { label: admissionLabels[status], href };
}

export function getAdmissions() {
  return admissions;
}

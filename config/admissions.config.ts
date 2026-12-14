export const admissionLabels = {
  OPEN: "Apply Now",
  CLOSED: "Applications Closed",
  UPCOMING: "Opening Soon",
  FULL: "Seats Filled",
  PAUSED: "Temporarily Unavailable",
  WAITLIST: "Join Waitlist",
  ALREADY_APPLIED: "Track Application",
  ENROLLED: "Go to Intern Dashboard",
} as const;

export type AdmissionStatus = keyof typeof admissionLabels;
export const admissions = {
  status: "UPCOMING" as AdmissionStatus,
  previewEnabled: true,
};

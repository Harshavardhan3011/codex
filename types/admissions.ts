export const documentKinds = ["resume", "college-id", "certificate", "portfolio"] as const;
export type DocumentKind = typeof documentKinds[number];
export const documentLabels: Record<DocumentKind, string> = {
  resume: "Resume PDF",
  "college-id": "College ID proof",
  certificate: "Technical certificate",
  portfolio: "Project portfolio",
};
export interface LiveBatch {
  id: string;
  name: string;
  feeMinor: number;
  closesAt: string;
  seatsRemaining: number;
  requiredDocuments: DocumentKind[];
}
export interface LivePolicies { version: string; privacyUrl: string; termsUrl: string }
export interface PublicAdmissions {
  visible: boolean;
  questions?: string[];
  batches: LiveBatch[];
}
export interface TrackingStatus {
  reference: string;
  domain: string;
  batch: string;
  stage: number;
  status: string;
  updatedAt: string;
}
export const previewModeNote = "Demo. Use fictional details. Drafts stay in this browser.";

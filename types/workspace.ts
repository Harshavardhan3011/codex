import type { ApplicationStage } from "./application";

export type APIResponse<T> =
  { status: "available"; data: T } | { status: "unavailable"; message: string };
export interface User {
  id: string;
  email: string;
  displayName: string;
}
export interface Applicant {
  id: string;
  userId: string;
  stage: ApplicationStage;
}
export interface Batch {
  id: string;
  domainCode: string;
  startsAt?: string;
  endsAt?: string;
}
export type QuestionKind =
  "mcq" | "aptitude" | "coding" | "written" | "scenario";
export interface Question {
  id: string;
  kind: QuestionKind;
  prompt: string;
  options?: readonly string[];
}
export interface Assessment {
  id: string;
  domainCode: string;
  durationSeconds: number;
  questions: readonly Question[];
}
export interface AssessmentAttempt {
  id: string;
  assessmentId: string;
  answers: Record<string, string>;
  expiresAt: string;
}
export interface Interview {
  scheduledAt?: string;
  meetingUrl?: string;
  outcome?: "pending" | "published";
}
export type SelectionStatus =
  "pending" | "selected" | "not-selected" | "waitlisted";
export interface Payment {
  reference: string;
  amount: number;
  status: "pending" | "verified" | "refunded";
}
export interface OfferLetter {
  id: string;
  acceptedAt?: string;
  downloadUrl?: string;
}
export interface InternProfile {
  internId?: string;
  activatedAt?: string;
}
export interface Notification {
  id: string;
  message: string;
  read: boolean;
}
export interface SupportTicket {
  subject: string;
  message: string;
}

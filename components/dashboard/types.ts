import type { ApplicationDraft, Domain } from "../../types/application";
export interface DashboardContext {
  draft: ApplicationDraft | null;
  domain?: Domain;
  submitted: boolean;
}

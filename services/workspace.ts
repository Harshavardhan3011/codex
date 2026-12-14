import { assessmentBanks } from "../config/assessment.config";
import type {
  APIResponse,
  Assessment,
  AssessmentAttempt,
  InternProfile,
  Interview,
  OfferLetter,
  Payment,
  SelectionStatus,
} from "../types/workspace";

export interface WorkspaceService {
  assessment(domainCode?: string): APIResponse<Assessment>;
  assessmentResult(): APIResponse<AssessmentAttempt>;
  interview(): APIResponse<Interview>;
  selection(): APIResponse<SelectionStatus>;
  payment(): APIResponse<Payment>;
  offerLetter(): APIResponse<OfferLetter>;
  onboarding(): APIResponse<InternProfile>;
}

function unavailable(
  message: string,
): Extract<APIResponse<never>, { status: "unavailable" }> {
  return { status: "unavailable", message };
}

export const workspace: WorkspaceService = {
  assessment: (code) =>
    unavailable(
      code && !assessmentBanks.has(code)
        ? "No assessment is configured for this domain."
        : "Locked until profile review is approved",
    ),
  assessmentResult: () => unavailable("No published results"),
  interview: () => unavailable("Not scheduled"),
  selection: () => unavailable("Not published"),
  payment: () => unavailable("Locked until selection"),
  offerLetter: () =>
    unavailable("Locked until payment verification and approval"),
  onboarding: () => unavailable("Not activated"),
};

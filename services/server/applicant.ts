import "server-only";
import { centralAdmin } from "./admin";
import { idPattern } from "./admissions";
import { requiredEnv, serviceUrl, ServiceError } from "./config";
import { centralIdentity } from "./identity";
import { database, rpc } from "./supabase";

const uuidPattern = /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i;

export async function linkApplicant(request: Request, reference: string, userId: unknown) {
  const actor = await centralAdmin(request);
  if (actor.role === "reviewer") throw new ServiceError(403, "You do not have access to this operation.");
  if (!idPattern.test(reference) || typeof userId !== "string" || !uuidPattern.test(userId)) {
    throw new ServiceError(400, "Provide an existing centralized account and application ID.");
  }
  const key = requiredEnv("CODEXA_SUPABASE_SECRET_KEY");
  const headers = new Headers({ apikey: key });
  if (!key.startsWith("sb_secret_")) headers.set("Authorization", "Bearer " + key);
  const response = await fetch(serviceUrl("CODEXA_SUPABASE_URL") + "/auth/v1/admin/users/" + userId,
    { headers, redirect: "error", cache: "no-store", signal: AbortSignal.timeout(7000) });
  if (response.status === 404) throw new ServiceError(404, "Centralized account not found.");
  if (!response.ok) throw new ServiceError(503, "The account service is unavailable.");
  const user = await response.json() as { id?: string; email?: string; email_confirmed_at?: string };
  if (user.id !== userId || !user.email || !user.email_confirmed_at) {
    throw new ServiceError(409, "The centralized account needs a verified email address.");
  }
  return rpc("codexa_link_applicant_account", { p_actor: actor.user_id, p_reference: reference, p_user: user.id, p_email: user.email });
}

export async function applicantWorkspace(request: Request, reference: string) {
  const identity = await centralIdentity(request);
  if (!idPattern.test(reference)) throw new ServiceError(404, "Application not found.");
  const result = await rpc<unknown>("codexa_applicant_workspace", { p_user: identity.id, p_reference: reference });
  if (!result) throw new ServiceError(404, "Application not found.");
  return result;
}

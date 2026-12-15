import "server-only";
import { requiredEnv, serviceUrl, ServiceError } from "./config";

export async function centralIdentity(request: Request) {
  const bearer = request.headers.get("authorization") ?? "";
  if (!/^Bearer [A-Za-z0-9_.-]{20,8192}$/.test(bearer)) throw new ServiceError(401, "Authentication required.");
  const response = await fetch(serviceUrl("CODEXA_SUPABASE_URL") + "/auth/v1/user", {
    headers: { apikey: requiredEnv("CODEXA_SUPABASE_PUBLISHABLE_KEY"), authorization: bearer },
    redirect: "error", cache: "no-store", signal: AbortSignal.timeout(7000),
  });
  if (response.status === 401 || response.status === 403) throw new ServiceError(401, "Authentication required.");
  if (!response.ok) throw new ServiceError(503, "The account service is unavailable.");
  const identity = await response.json() as { id?: string; email?: string };
  if (!identity.id || !/^[0-9a-f-]{36}$/i.test(identity.id)) throw new ServiceError(401, "Authentication required.");
  return { id: identity.id, email: identity.email };
}

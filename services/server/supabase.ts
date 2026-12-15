import "server-only";
import { requiredEnv, serviceUrl, ServiceError } from "./config";

export async function database<T>(path: string, init: RequestInit = {}): Promise<T> {
  const key = requiredEnv("CODEXA_SUPABASE_SECRET_KEY");
  const headers = new Headers(init.headers);
  headers.set("apikey", key);
  if (!key.startsWith("sb_secret_")) headers.set("Authorization", "Bearer " + key);
  if (typeof init.body === "string") headers.set("Content-Type", "application/json");
  const response = await fetch(serviceUrl("CODEXA_SUPABASE_URL") + path, {
    ...init, headers, redirect: "error", cache: "no-store", signal: AbortSignal.timeout(10_000),
  });
  if (!response.ok) {
    const error = await response.json().catch(() => null) as { message?: string } | null;
    const known: Record<string, [number, string]> = {
      admission_closed: [409, "This batch is closed or full."],
      duplicate_application: [409, "An application with this email already exists for this batch."],
      invalid_verification: [400, "The email confirmation code is invalid or expired."],
      rate_limited: [429, "Too many requests. Try again later."],
      stale_revision: [409, "This application changed. Reload it before reviewing."],
      invalid_transition: [409, "This status change is not allowed."],
      forbidden: [403, "You do not have access to this operation."],
      not_found: [404, "The requested record was not found."],
    };
    const mapped = known[error?.message ?? ""];
    if (mapped) throw new ServiceError(...mapped);
    throw new ServiceError(503, "The application service is temporarily unavailable.");
  }
  if (response.status === 204) return undefined as T;
  return response.json() as Promise<T>;
}

export function rpc<T>(name: string, args: Record<string, unknown>) {
  return database<T>("/rest/v1/rpc/" + name, { method: "POST", body: JSON.stringify(args) });
}

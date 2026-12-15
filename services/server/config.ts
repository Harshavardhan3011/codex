import "server-only";

export class ServiceError extends Error {
  constructor(public readonly status: number, message: string) { super(message); }
}

export function applicationMode() {
  const configured = process.env.CODEXA_APPLICATION_MODE;
  if (configured === "live" || configured === "disabled") return configured;
  if (process.env.NODE_ENV !== "production" && (!configured || configured === "preview")) return "preview";
  // Opt in explicitly for isolated production-build browser tests and private demo deployments.
  return configured === "preview" ? "preview" : "disabled";
}

export function requiredEnv(name: string) {
  const value = process.env[name]?.trim();
  if (!value) throw new ServiceError(503, "This service has not been configured.");
  return value;
}

export function serviceUrl(name: string) {
  const value = requiredEnv(name);
  try {
    const url = new URL(value);
    if (url.username || url.password || url.search || url.hash ||
        (url.protocol !== "https:" && !(url.protocol === "http:" && ["localhost", "127.0.0.1"].includes(url.hostname)))) throw new Error();
    return url.origin;
  } catch { throw new ServiceError(503, "This service has not been configured."); }
}

export function liveOnly() {
  if (applicationMode() !== "live") throw new ServiceError(503, "Live applications are unavailable.");
}

export function livePolicies() {
  function policyLink(name: string) {
    try {
      const url = new URL(requiredEnv(name));
      if (url.protocol === "https:" && !url.username && !url.password) return url.href;
    } catch { /* report a safe error below */ }
    throw new ServiceError(503, "Application policies have not been published.");
  }
  return { version: requiredEnv("CODEXA_POLICY_VERSION"), privacyUrl: policyLink("CODEXA_PRIVACY_URL"), termsUrl: policyLink("CODEXA_TERMS_URL") };
}

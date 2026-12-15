import "server-only";
import { documentKinds } from "../../types/admissions";
import { findDomain } from "../../config/domains.config";
import { idPattern } from "./admissions";
import { requiredEnv, serviceUrl, ServiceError } from "./config";
import { centralIdentity } from "./identity";
import { database, rpc } from "./supabase";

type Actor = { user_id: string; role: "owner" | "admissions" | "reviewer" };

export async function centralAdmin(request: Request): Promise<Actor> {
  const identity = await centralIdentity(request);
  const roles = await database<Actor[]>("/rest/v1/codexa_admission_admins?" + new URLSearchParams({
    select: "user_id,role", user_id: "eq." + identity.id, enabled: "eq.true", limit: "1",
  }));
  if (!roles[0]) throw new ServiceError(403, "You do not have access to this operation.");
  return roles[0];
}

export async function adminApplications(request: Request, reference?: string) {
  await centralAdmin(request);
  const query = new URLSearchParams({
    select: reference
      ? "reference,email,batch_id,responses,stage,status,revision,created_at,updated_at,fee_minor"
      : "reference,email,batch_id,stage,status,revision,created_at,updated_at",
    order: "created_at.desc,id.desc", limit: reference ? "1" : "50",
  });
  if (reference) {
    if (!idPattern.test(reference)) throw new ServiceError(404, "Application not found.");
    query.set("reference", "eq." + reference);
  } else {
    const page = Number(new URL(request.url).searchParams.get("page") ?? "0");
    if (!Number.isInteger(page) || page < 0 || page > 200) throw new ServiceError(400, "Invalid page.");
    query.set("offset", String(page * 50));
  }
  return database<unknown[]>("/rest/v1/codexa_applications?" + query);
}

export async function review(request: Request, reference: string, input: Record<string, unknown>) {
  const actor = await centralAdmin(request);
  if (!idPattern.test(reference)) throw new ServiceError(404, "Application not found.");
  const { stage, status, revision } = input;
  if (typeof stage !== "number" || !Number.isInteger(stage) || typeof status !== "string" ||
      typeof revision !== "number" || !Number.isInteger(revision) || revision < 0) throw new ServiceError(400, "Invalid review.");
  return rpc("codexa_review_application", {
    p_actor: actor.user_id, p_reference: reference, p_stage: stage, p_status: status, p_revision: revision,
  });
}

export async function adminCatalog(request: Request) {
  await centralAdmin(request);
  const [settings, domains, batches] = await Promise.all([
    database("/rest/v1/codexa_admission_settings?select=accepting,announcement"),
    database("/rest/v1/codexa_admission_domains?select=*"),
    database("/rest/v1/codexa_admission_batches?select=*&order=opens_at.desc&limit=100"),
  ]);
  return { settings, domains, batches };
}

export async function updateCatalog(request: Request, input: Record<string, unknown>) {
  const actor = await centralAdmin(request);
  if (actor.role === "reviewer") throw new ServiceError(403, "You do not have access to this operation.");
  const { kind, payload } = input;
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) throw new ServiceError(400, "Invalid configuration.");
  const value = payload as Record<string, unknown>;
  const domain = typeof value.domain_code === "string" ? findDomain(value.domain_code) : null;
  if (kind === "global") {
    if (typeof value.accepting !== "boolean" || typeof value.announcement !== "string" || value.announcement.length > 1000) {
      throw new ServiceError(400, "Invalid admissions settings.");
    }
  } else if (kind === "domain") {
    if (!domain || typeof value.visible !== "boolean" || typeof value.enabled !== "boolean" ||
        !Array.isArray(value.questions) || value.questions.length > 30 ||
        !value.questions.every(q => typeof q === "string" && q.length > 0 && q.length <= 300) ||
        new Set(value.questions).size !== value.questions.length) throw new ServiceError(400, "Invalid domain settings.");
  } else if (kind === "batch") {
    if (!domain || typeof value.name !== "string" || !value.name.trim() || value.name.length > 100 ||
        typeof value.enabled !== "boolean" || typeof value.seats !== "number" || !Number.isInteger(value.seats) || value.seats < 1 || value.seats > 100_000 ||
        typeof value.fee_minor !== "number" || !Number.isInteger(value.fee_minor) || value.fee_minor < 0 || value.fee_minor > 10_000_000 ||
        typeof value.opens_at !== "string" || typeof value.closes_at !== "string" ||
        !Number.isFinite(Date.parse(value.opens_at)) || !(Date.parse(value.closes_at) > Date.parse(value.opens_at)) ||
        !Array.isArray(value.required_documents) || !value.required_documents.includes("resume") ||
        !value.required_documents.every(key => documentKinds.includes(key))) throw new ServiceError(400, "Invalid batch settings.");
  } else throw new ServiceError(400, "Invalid configuration type.");

  return rpc("codexa_configure_admissions", { p_actor: actor.user_id, p_kind: kind, p_data: value });
}

export async function downloadDocument(request: Request, reference: string, kind: string) {
  await centralAdmin(request);
  if (!idPattern.test(reference) || !documentKinds.some(value => value === kind)) throw new ServiceError(404, "Document not found.");
  const rows = await database<{ document_paths: Record<string, string> }[]>("/rest/v1/codexa_applications?" + new URLSearchParams({
    select: "document_paths", reference: "eq." + reference, limit: "1",
  }));
  const path = rows[0]?.document_paths[kind];
  if (!path || !/^[a-f0-9-]{36}\/[a-z-]+\.pdf$/.test(path)) throw new ServiceError(404, "Document not found.");
  const bucket = encodeURIComponent(process.env.CODEXA_DOCUMENT_BUCKET?.trim() || "codexa-application-documents");
  const key = requiredEnv("CODEXA_SUPABASE_SECRET_KEY");
  const headers = new Headers({ apikey: key });
  if (!key.startsWith("sb_secret_")) headers.set("authorization", "Bearer " + key);
  const response = await fetch(serviceUrl("CODEXA_SUPABASE_URL") + "/storage/v1/object/authenticated/" + bucket + "/" + path, {
    headers, redirect: "error", cache: "no-store", signal: AbortSignal.timeout(10_000),
  });
  if (!response.ok || !response.body) throw new ServiceError(response.status === 404 ? 404 : 503, "Document unavailable.");
  return new Response(response.body, { headers: { "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff",
    "Content-Type": "application/pdf", "Content-Disposition": 'attachment; filename="' + kind + '.pdf"' } });
}

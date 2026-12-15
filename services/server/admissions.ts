import "server-only";
import { createHmac, randomBytes, randomUUID } from "node:crypto";
import { findDomain } from "../../config/domains.config";
import { fieldsForStep, validateResume, validateSubmission } from "../../schemas/application";
import { validEmail } from "../../schemas/authentication";
import { documentKinds, type DocumentKind, type LiveBatch, type PublicAdmissions, type TrackingStatus } from "../../types/admissions";
import { livePolicies, requiredEnv, ServiceError } from "./config";
import { sendMail, verifyMailConfig } from "./mail";
import { database, rpc } from "./supabase";

type BatchRow = {
  id: string; name: string; domain_code: string; fee_minor: number;
  closes_at: string; seats_remaining: number; required_documents: DocumentKind[];
};
type Receipt = { id: string; reference: string; replayed: boolean };

export const idPattern = /^CXA-[A-Z]{3}-[A-F0-9]{24}$/;
const uuidPattern = /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i;
const maxFileBytes = 3_670_016;

export function digest(scope: string, value: string) {
  const secret = requiredEnv("CODEXA_SECURITY_SECRET");
  if (secret.length < 32) throw new ServiceError(503, "This service has not been configured.");
  return createHmac("sha256", secret).update(scope + ":" + value).digest("hex");
}

export async function limit(scope: string, key: string, max: number, seconds: number) {
  if (!await rpc<boolean>("codexa_limit", { p_bucket: scope + ":" + digest(scope, key), p_max: max, p_window: seconds })) {
    throw new ServiceError(429, "Too many requests. Try again later.");
  }
}

export async function publicAdmissions(domainCode: string): Promise<PublicAdmissions> {
  if (!findDomain(domainCode)) throw new ServiceError(404, "Domain not found.");
  const [domains, settings] = await Promise.all([
    database<{ visible: boolean; enabled: boolean; questions: string[] }[]>("/rest/v1/codexa_admission_domains?select=visible,enabled,questions&code=eq." + domainCode),
    database<{ accepting: boolean }[]>("/rest/v1/codexa_admission_settings?select=accepting"),
  ]);
  const domain = domains[0];
  if (!domain?.visible || !domain.enabled || !settings[0]?.accepting) return { visible: !!domain?.visible, batches: [] };
  const batches = await rpc<BatchRow[]>("codexa_open_batches", { p_domain: domainCode });
  return { visible: true, questions: domain.questions.length ? domain.questions : undefined, batches: batches.map((row): LiveBatch => ({
    id: row.id, name: row.name, feeMinor: row.fee_minor, closesAt: row.closes_at, seatsRemaining: row.seats_remaining, requiredDocuments: row.required_documents,
  })) };
}

function emailValue(value: unknown) {
  const email = typeof value === "string" ? value.trim().toLowerCase() : "";
  if (email.length > 254 || !validEmail(email)) throw new ServiceError(400, "Enter a valid email address.");
  return email;
}

export async function issueVerification(rawEmail: unknown) {
  verifyMailConfig();
  const email = emailValue(rawEmail);
  await limit("email-global", "all", 120, 3600);
  await limit("email", email, 5, 3600);
  const code = randomBytes(16).toString("hex");
  const hashed = digest("verify", email + ":" + code);
  if (!await rpc<boolean>("codexa_issue_email_challenge", { p_email: email, p_digest: hashed })) {
    throw new ServiceError(429, "Wait one minute before requesting another code.");
  }
  await sendMail(email, "CodeXa application email confirmation", "Paste this code into the CodeXa application form. It expires in 15 minutes.\n\n" + code, "verify-" + hashed);
}

const trackedBatch = "Preferred batch";

export async function publicTracking(rawReference: unknown): Promise<TrackingStatus | null> {
  await limit("tracking-global", "all", 1200, 60);
  const reference = typeof rawReference === "string" ? rawReference.trim().toUpperCase() : "";
  if (!idPattern.test(reference)) return null;
  const rows = await database<{
    reference: string; stage: number; status: string; updated_at: string;
    codexa_admission_batches: { name: string; domain_code: string };
  }[]>("/rest/v1/codexa_applications?" + new URLSearchParams({
    reference: "eq." + reference,
    select: "reference,stage,status,updated_at,codexa_admission_batches(name,domain_code)", limit: "1",
  }));
  const row = rows[0];
  return row ? { reference: row.reference, stage: row.stage, status: row.status, updatedAt: row.updated_at,
    domain: row.codexa_admission_batches.domain_code, batch: row.codexa_admission_batches.name } : null;
}

function parseValues(value: FormDataEntryValue | null) {
  let fields: unknown;
  try { fields = typeof value === "string" && value.length <= 50_000 ? JSON.parse(value) : null; } catch { fields = null; }
  if (!fields || typeof fields !== "object" || Array.isArray(fields) ||
      !Object.values(fields).every(entry => typeof entry === "string" && entry.length <= 4000)) {
    throw new ServiceError(400, "Invalid application answers.");
  }
  return fields as Record<string, string>;
}

async function checkedDocuments(form: FormData, required: DocumentKind[]) {
  const result: Partial<Record<DocumentKind, File>> = {};
  for (const kind of documentKinds) {
    const file = form.get(kind);
    if (!file && !required.includes(kind)) continue;
    if (!(file instanceof File) || file.size > maxFileBytes || !validateResume(file) ||
        await file.slice(0, 5).text() !== "%PDF-") {
      throw new ServiceError(400, "Attach a valid PDF for each required document.");
    }
    result[kind] = file;
  }
  return result;
}

type MailRow = { id: string; reference: string; email: string };

export async function acknowledge(application: MailRow) {
  const queued = await database<{ sent_at: string | null }[]>("/rest/v1/codexa_mail_outbox?select=sent_at&application_id=eq." + application.id);
  if (!queued[0] || queued[0].sent_at) return;
  await sendMail(application.email, "Your CodeXa application was received",
    "Application ID: " + application.reference + "\n\nKeep this ID to track your application.",
    "application-" + application.id);
  await database("/rest/v1/codexa_mail_outbox?application_id=eq." + application.id, {
    method: "PATCH", body: JSON.stringify({ sent_at: new Date().toISOString() }),
  });
}

export async function submitApplication(form: FormData) {
  const policies = livePolicies();
  const code = form.get("domain");
  const base = typeof code === "string" ? findDomain(code) : undefined;
  if (!base) throw new ServiceError(400, "Choose a valid internship domain.");
  const raw = parseValues(form.get("values"));
  const email = emailValue(raw["Email address"]);
  const verification = typeof form.get("verification") === "string" ? String(form.get("verification")).trim().toLowerCase() : "";
  if (!/^[a-f0-9]{32}$/.test(verification)) throw new ServiceError(400, "Enter the code emailed to you.");
  const batchId = raw[trackedBatch];
  if (!batchId || !uuidPattern.test(batchId)) throw new ServiceError(400, "Choose a valid batch.");
  const hashed = digest("verify", email + ":" + verification);
  await limit("submission", email, 20, 3600);

  const replay = await database<MailRow[]>("/rest/v1/codexa_applications?" + new URLSearchParams({
    select: "id,reference,email", email: "eq." + email, batch_id: "eq." + batchId, verification_digest: "eq." + hashed, limit: "1",
  }));
  if (replay[0]) {
    await acknowledge(replay[0]).catch(() => {});
    return { reference: replay[0].reference, replayed: true };
  }

  const challenge = await database<{ digest: string; expires_at: string }[]>("/rest/v1/codexa_email_challenges?" + new URLSearchParams({
    select: "digest,expires_at", email: "eq." + email, limit: "1",
  }));
  if (challenge[0]?.digest !== hashed || Date.parse(challenge[0].expires_at) <= Date.now()) {
    throw new ServiceError(400, "The email confirmation code is invalid or expired.");
  }
  const admissions = await publicAdmissions(base.code);
  const batch = admissions.batches.find(choice => choice.id === batchId);
  if (!batch) throw new ServiceError(409, "This batch is no longer open.");
  if (form.get("policy-version") !== policies.version) throw new ServiceError(409, "Application policies changed. Reload the form before submitting.");
  if (form.get("fee") !== String(batch.feeMinor) ||
      ["accept-fee", "accept-privacy", "accept-terms", "confirm-accuracy"].some(key => form.get(key) !== "on")) {
    throw new ServiceError(400, "Confirm the fee, policies, terms and accuracy before submitting.");
  }

  const domain = admissions.questions ? { ...base, questions: admissions.questions } : base;
  const files = await checkedDocuments(form, batch.requiredDocuments);
  // The shared schema validates the expected field names and all user-entered answers.
  const values: Record<string, string> = {};
  for (let step = 0; step < 5; step++) for (const field of fieldsForStep(step, domain)) {
    if (raw[field.name] !== undefined) values[field.name] = raw[field.name];
  }
  // The live batch was validated independently against the current catalog.
  const invalid = validateSubmission(domain, { ...values, "Resume PDF": files.resume?.name ?? "" }, [batch]);
  if (invalid) throw new ServiceError(400, invalid.message);

  const fileGroup = randomUUID();
  const bucket = encodeURIComponent(process.env.CODEXA_DOCUMENT_BUCKET?.trim() || "codexa-application-documents");
  const paths: Partial<Record<DocumentKind, string>> = {};
  for (const kind of documentKinds) {
    const file = files[kind];
    if (!file) continue;
    const path = fileGroup + "/" + kind + ".pdf";
    await database("/storage/v1/object/" + bucket + "/" + path, {
      method: "POST", headers: { "Content-Type": "application/pdf", "x-upsert": "false" }, body: file,
    });
    paths[kind] = path;
  }
  const receipt = await rpc<Receipt>("codexa_submit_application", {
    p_domain: base.code, p_batch: batchId, p_email: email, p_digest: hashed,
    p_reference: "CXA-" + base.code.toUpperCase() + "-" + randomBytes(12).toString("hex").toUpperCase(),
    p_responses: values, p_documents: paths, p_fee: batch.feeMinor, p_policy: policies.version,
  });
  await acknowledge({ id: receipt.id, reference: receipt.reference, email }).catch(() => {});
  return { reference: receipt.reference, replayed: receipt.replayed };
}

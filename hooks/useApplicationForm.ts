"use client";
import { useRef, useState, type FormEvent } from "react";
import { createApplicationId } from "../services/applications";
import { steps } from "../config/application.config";
import { resumeField, validateResume, validateStep, validateSubmission } from "../schemas/application";
import type { Domain } from "../types/application";
import type { DocumentKind, LiveBatch } from "../types/admissions";
import { useApplicationDraft } from "./useApplicationDraft";

export function useApplicationForm(domain: Domain, batches?: LiveBatch[]) {
  const live = batches !== undefined;
  const { draft, save, storageError } = useApplicationDraft(domain.code, !live);
  const [error, setError] = useState("");
  const [files, setFiles] = useState<Partial<Record<DocumentKind, File>>>({});
  const [submitting, setSubmitting] = useState(false);
  const inFlight = useRef(false);
  const furthestStep = draft?.furthestStep ?? draft?.step ?? 0;
  const batch = batches?.find(item => item.id === draft?.values["Preferred batch"]);

  function goTo(step: number) {
    if (inFlight.current) return;
    setError("");
    if (draft && step >= 0 && step <= furthestStep) save({ ...draft, step, furthestStep });
  }

  function setValue(name: string, value: string) {
    if (draft) save({ ...draft, values: { ...draft.values, [name]: value } });
  }

  function selectResume(file: File | undefined) {
    if (file && validateResume(file)) {
      setValue(resumeField, file.name);
      setError("");
    } else {
      setValue(resumeField, "");
      setError("Select a PDF of 5 MB or less.");
    }
  }

  function selectLiveFile(kind: DocumentKind, file?: File) {
    const valid = !!file && file.size <= 3_670_016 && validateResume(file);
    setFiles(current => ({ ...current, [kind]: valid ? file : undefined }));
    if (kind === "resume") setValue(resumeField, valid ? file.name : "");
    setError(file && !valid ? "Use PDF files smaller than 3.5 MB." : "");
  }

  const stepError = draft ? validateStep(draft.step, domain, draft.values, batches) ||
    (live && draft.step === 5 && batch?.requiredDocuments.some(kind => !files[kind]) ? "Attach every required PDF." : null) : null;

  async function next(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!draft || draft.submitted || inFlight.current) return;
    setError("");
    if (stepError) { setError(stepError); return; }
    if (draft.step < steps.length - 1) {
      save({ ...draft, step: draft.step + 1, furthestStep: Math.max(furthestStep, draft.step + 1) });
      return;
    }
    const invalid = validateSubmission(domain, draft.values, batches);
    if (invalid) {
      save({ ...draft, step: invalid.step, furthestStep });
      setError(invalid.message);
      return;
    }
    if (!live) {
      save({ ...draft, submitted: true, id: createApplicationId(domain.code) });
      return;
    }
    if (!batch || batch.requiredDocuments.some(kind => !files[kind])) {
      setError("Select a batch and attach all required documents before submitting.");
      return;
    }
    const form = new FormData(event.currentTarget);
    form.set("domain", domain.code);
    form.set("values", JSON.stringify(draft.values));
    form.set("fee", String(batch.feeMinor));
    for (const [kind, file] of Object.entries(files)) if (file) form.set(kind, file);
    inFlight.current = true;
    setSubmitting(true);
    try {
      const response = await fetch("/api/applications", { method: "POST", body: form });
      const body = await response.json();
      if (!response.ok) { setError(body.error || "Unable to submit your application."); return; }
      if (typeof body.reference !== "string") throw new Error("Missing application reference");
      save({ ...draft, submitted: true, id: body.reference });
    } catch { setError("Submission could not be confirmed. Retry with the same confirmation code."); }
    finally { inFlight.current = false; setSubmitting(false); }
  }

  return { draft, furthestStep, error, storageError, goTo, setValue, selectResume, next, stepError, batch, files, selectLiveFile, submitting };
}

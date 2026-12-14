"use client";
import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { steps } from "../config/application.config";
import {
  resumeField,
  validateResume,
  validateStep,
  validateSubmission,
} from "../schemas/application";
import type { Domain } from "../types/application";
import { useApplicationDraft } from "./useApplicationDraft";

export function useApplicationForm(domain: Domain) {
  const { draft, save, storageError } = useApplicationDraft(domain.code);
  const [error, setError] = useState("");
  const router = useRouter();

  function goTo(step: number) {
    setError("");
    if (draft && step >= 0 && step <= draft.step) save({ ...draft, step });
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

  function next(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!draft || draft.submitted) return;
    setError("");
    const message = validateStep(draft.step, domain, draft.values);
    if (message) {
      setError(message);
      return;
    }
    if (draft.step < steps.length - 1) {
      save({ ...draft, step: draft.step + 1 });
      return;
    }
    const invalid = validateSubmission(domain, draft.values);
    if (invalid) {
      save({ ...draft, step: invalid.step });
      setError(invalid.message);
      return;
    }
    const id =
      "CXA-DEMO-" +
      domain.code.toUpperCase() +
      "-" +
      Date.now().toString().slice(-6);
    if (save({ ...draft, submitted: true, id })) router.push("/dashboard");
  }
  return { draft, error, storageError, goTo, setValue, selectResume, next };
}

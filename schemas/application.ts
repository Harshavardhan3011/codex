import { fields, steps } from "../config/application.config";
import type { Domain, Field } from "../types/application";
import { validEmail } from "./authentication";

export const resumeField = "Resume PDF";
export const maxResumeBytes = 5 * 1024 * 1024;

export function validateResume(
  file: Pick<File, "name" | "type" | "size"> | undefined,
) {
  return (
    !!file &&
    file.name.toLowerCase().endsWith(".pdf") &&
    (!file.type || file.type === "application/pdf") &&
    file.size > 0 &&
    file.size <= maxResumeBytes
  );
}

export function fieldsForStep(step: number, domain: Domain, batches?: { id: string; name: string }[]): Field[] {
  if (step === 4 && batches) return fields[step].map(field => field.name === "Preferred batch" ? {
    ...field, choices: batches.map(batch => batch.id), choiceLabels: Object.fromEntries(batches.map(batch => [batch.id, batch.name])),
  } : field);
  if (step === 3)
    return domain.questions.map((name) => ({ name, type: "textarea" }));
  return fields[step] ?? [];
}

function validUrl(value: string) {
  try {
    return ["http:", "https:"].includes(new URL(value).protocol);
  } catch {
    return false;
  }
}

export function validateStep(
  step: number,
  domain: Domain,
  values: Record<string, string>,
  batches?: { id: string; name: string }[],
): string | null {
  for (const field of fieldsForStep(step, domain, batches)) {
    const value = values[field.name]?.trim() ?? "";
    if (!value && !field.optional)
      return "Enter " + field.name.toLowerCase() + ".";
    if (!value) continue;
    if (field.choices && !field.choices.includes(value))
      return "Choose a valid option for " + field.name.toLowerCase() + ".";
    if (field.type === "email" && !validEmail(value))
      return "Enter a valid email address.";
    if (
      field.type === "tel" &&
      (!/^\+?[\d ()-]+$/.test(value) ||
        !/^\d{7,15}$/.test(value.replace(/\D/g, "")))
    ) {
      return "Enter a valid phone number for " + field.name.toLowerCase() + ".";
    }
    if (field.type === "url" && !validUrl(value))
      return (
        "Enter a valid HTTP or HTTPS URL for " + field.name.toLowerCase() + "."
      );
    if (
      field.name === "Daily available hours" &&
      !(Number(value) > 0 && Number(value) <= 24)
    )
      return "Enter daily hours between 0 and 24.";
    if (
      field.name === "Graduation year" &&
      (!/^\d{4}$/.test(value) ||
        Number(value) < 1900 ||
        Number(value) > new Date().getFullYear() + 15)
    ) {
      return "Enter a valid four-digit graduation year.";
    }
  }
  if (step === 5 && !values[resumeField]?.toLowerCase().endsWith(".pdf"))
    return "Choose a fictional resume PDF or use the demo document.";
  return null;
}

export function validateSubmission(
  domain: Domain,
  values: Record<string, string>,
  batches?: { id: string; name: string }[],
) {
  for (let step = 0; step < steps.length - 1; step++) {
    const message = validateStep(step, domain, values, batches);
    if (message) return { step, message };
  }
  return null;
}

import { domains, findDomain } from "../config/domains.config";
import { steps } from "../config/application.config";
import { readJSON, type StoragePort } from "../lib/storage";
import type { Application, ApplicationDraft } from "../types/application";

const legacyKey = "codexa-preview-draft-v1";
const activeKey = "codexa-preview-active-domain";
const draftKey = (domain: string) => "codexa-preview-draft-v2:" + domain;

export function blankDraft(domain: string): ApplicationDraft {
  return { domain, step: 0, values: {}, submitted: false, id: "" };
}

function isDraft(value: unknown): value is ApplicationDraft {
  if (!value || typeof value !== "object") return false;
  const record = value as Partial<ApplicationDraft>;
  return (
    typeof record.domain === "string" &&
    !!findDomain(record.domain) &&
    typeof record.step === "number" &&
    Number.isInteger(record.step) &&
    record.step >= 0 &&
    record.step < steps.length &&
    (record.furthestStep === undefined ||
      (Number.isInteger(record.furthestStep) && record.furthestStep >= record.step && record.furthestStep < steps.length)) &&
    typeof record.id === "string" &&
    typeof record.submitted === "boolean" &&
    !!record.values &&
    typeof record.values === "object" &&
    !Array.isArray(record.values) &&
    Object.values(record.values).every((entry) => typeof entry === "string")
  );
}

export function createApplicationId(domain: string) {
  const bytes = crypto.getRandomValues(new Uint8Array(6));
  const suffix = Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("").toUpperCase();
  return ["CXA", domain.toUpperCase(), suffix].join("-");
}

export interface ApplicationRepository {
  read(domain: string): ApplicationDraft | null;
  findSubmitted(id: string): Application | null;
  active(): ApplicationDraft | null;
  save(draft: ApplicationDraft): boolean;
}

export function applications(storage: StoragePort): ApplicationRepository {
  function legacy() {
    const value = readJSON(storage, legacyKey);
    return isDraft(value) ? value : null;
  }
  function read(domain: string) {
    const value = readJSON(storage, draftKey(domain));
    if (isDraft(value) && value.domain === domain) return value;
    const older = legacy();
    return older?.domain === domain ? older : null;
  }
  return {
    read,
    findSubmitted(id) {
      const target = id.trim().toUpperCase();
      if (!target) return null;
      for (const domain of domains) {
        const record = read(domain.code);
        if (record?.submitted === true && record.id.toUpperCase() === target) {
          return { ...record, submitted: true };
        }
      }
      return null;
    },
    active() {
      const active = readJSON(storage, activeKey);
      return (typeof active === "string" ? read(active) : null) ?? legacy();
    },
    save(draft) {
      if (read(draft.domain)?.submitted) return false;
      try {
        storage.setItem(draftKey(draft.domain), JSON.stringify(draft));
      } catch {
        return false;
      }
      try {
        storage.setItem(activeKey, JSON.stringify(draft.domain));
      } catch {
        /* The per-domain record is already durable. */
      }
      return true;
    },
  };
}

export function browserApplications(): ApplicationRepository {
  return applications({
    getItem: (key) => window.localStorage.getItem(key),
    setItem: (key, value) => window.localStorage.setItem(key, value),
  });
}

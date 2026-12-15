"use client";
import { useEffect, useState } from "react";
import { blankDraft, browserApplications } from "../services/applications";
import type { ApplicationDraft } from "../types/application";

export function useApplicationDraft(domain: string, persist = true) {
  const [draft, setDraft] = useState<ApplicationDraft | null>(null);
  const [storageError, setStorageError] = useState(false);
  useEffect(() => {
    setDraft((persist ? browserApplications().read(domain) : null) ?? blankDraft(domain));
  }, [domain, persist]);

  function save(next: ApplicationDraft) {
    const saved = !persist || browserApplications().save(next);
    setStorageError(!saved);
    if (saved || !next.submitted) setDraft(next);
    return saved;
  }
  return { draft: draft?.domain === domain ? draft : null, save, storageError };
}

export function useActiveApplication() {
  const [draft, setDraft] = useState<ApplicationDraft | null>(null);
  useEffect(() => {
    setDraft(browserApplications().active());
  }, []);
  return draft;
}

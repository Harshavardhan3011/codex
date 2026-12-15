"use client";

import { useState } from "react";
import { documentKinds, documentLabels, type DocumentKind, type LiveBatch, type LivePolicies } from "../../types/admissions";

export function LiveDocuments({ batch, files, onFile }: {
  batch: LiveBatch; files: Partial<Record<DocumentKind, File>>; onFile: (kind: DocumentKind, file?: File) => void;
}) {
  return <div className="form-grid">
    {documentKinds.map(kind => <label key={kind} className="upload">
      <strong>{documentLabels[kind]}{batch.requiredDocuments.includes(kind) ? " (required)" : " (optional)"}</strong>
      <input type="file" accept="application/pdf,.pdf" onChange={event => onFile(kind, event.currentTarget.files?.[0])} />
      {files[kind] && <span>{files[kind]?.name}</span>}
    </label>)}
    <p className="fine">Upload PDFs only. The entire request, including attachments, must be smaller than 4 MB.</p>
  </div>;
}

export function LiveConfirmation({ email, batch, policies }: { email: string; batch: LiveBatch; policies: LivePolicies }) {
  const [sending, setSending] = useState(false);
  const [notice, setNotice] = useState("");
  async function verifyEmail() {
    setSending(true);
    setNotice("");
    try {
      const response = await fetch("/api/applications/verify", {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email }),
      });
      const body = await response.json();
      setNotice(response.ok ? "Check your inbox for the confirmation code." : body.error);
    } catch { setNotice("Email confirmation is temporarily unavailable."); }
    finally { setSending(false); }
  }
  return <div className="live-confirmation">
    <input type="hidden" name="policy-version" value={policies.version} />
    <p>Confirm that you can receive messages at <strong>{email}</strong>.</p>
    <button type="button" className="button secondary" disabled={sending} onClick={verifyEmail}>
      {sending ? "Sending…" : "Email me a confirmation code"}
    </button>
    <p role="status">{notice}</p>
    <label className="field">Confirmation code
      <input name="verification" required maxLength={32} pattern="[0-9a-fA-F]{32}" autoComplete="one-time-code" />
    </label>
    <label className="check"><input type="checkbox" name="accept-fee" required /> I acknowledge the proposed fee of {(batch.feeMinor / 100).toLocaleString("en-IN", { style: "currency", currency: "INR" })} if selected.</label>
    <label className="check"><input type="checkbox" name="accept-privacy" required /> <span>I have read the <a className="text-link" href={policies.privacyUrl} target="_blank" rel="noreferrer">privacy policy</a>.</span></label>
    <label className="check"><input type="checkbox" name="accept-terms" required /> <span>I accept the <a className="text-link" href={policies.termsUrl} target="_blank" rel="noreferrer">internship terms</a>.</span></label>
    <label className="check"><input type="checkbox" name="confirm-accuracy" required /> I confirm that the information and documents I provided are accurate.</label>
  </div>;
}

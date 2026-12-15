"use client";

import { useState } from "react";
import { Check } from "../ui/icons";
import { Button } from "../ui/primitives";

export function ApplicationReceipt({ id, track, live = false }: { id: string; track: string; live?: boolean }) {
  const [feedback, setFeedback] = useState("");

  async function copyId() {
    try {
      await navigator.clipboard.writeText(id);
      setFeedback("Application ID copied.");
    } catch {
      setFeedback("Select the ID above to copy it manually.");
    }
  }

  return (
    <section className="wrap section">
      <div className="panel application-receipt">
        <div className="receipt-mark"><Check /></div>
        <h1>{live ? "Application received" : "Demo application saved"}</h1>
        <p>{track}</p>
        <div className="receipt-reference">
          <span>Application ID</span>
          <code>{id || "Unavailable for this older draft"}</code>
          {id && <button type="button" className="button secondary" onClick={copyId}>Copy ID</button>}
        </div>
        <p className="fine">{live ? "Keep this ID to track your application. Anyone with the ID can see its public status." : "Keep this ID to track your application in this browser. No application was sent to CodeXa."}</p>
        <p role="status" className="receipt-feedback">{feedback}</p>
        <Button href="/track">Track application</Button>
      </div>
    </section>
  );
}

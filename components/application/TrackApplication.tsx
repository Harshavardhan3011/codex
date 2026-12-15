"use client";

import { type FormEvent, useState } from "react";
import { findDomain } from "../../config/domains.config";
import { browserApplications } from "../../services/applications";
import { stages } from "../../config/selection.config";
import type { TrackingStatus } from "../../types/admissions";
import type { Application } from "../../types/application";
import { PageContainer } from "../layout/PageContainer";
import { Badge, Button, Title } from "../ui/primitives";

export function TrackApplication({ mode = "preview" }: { mode?: "preview" | "disabled" | "live" }) {
  const [id, setId] = useState("");
  const [result, setResult] = useState<Application | null>(null);
  const [liveResult, setLiveResult] = useState<TrackingStatus | null>(null);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [error, setError] = useState("");

  async function lookup(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!id.trim()) {
      setError("Enter your application ID.");
      return;
    }
    setError("");
    if (mode === "disabled") { setError("Live tracking is unavailable."); return; }
    if (mode === "preview") {
      setResult(browserApplications().findSubmitted(id));
      setSearched(true);
      return;
    }
    setLoading(true);
    setLiveResult(null);
    setSearched(false);
    try {
      const response = await fetch("/api/applications/track", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ reference: id }) });
      const data = await response.json();
      if (response.ok) setLiveResult(data);
      else if (response.status !== 404) { setError(data.error); return; }
      setSearched(true);
    } catch { setError("Tracking is temporarily unavailable."); }
    finally { setLoading(false); }
  }

  return (
    <PageContainer>
      <Title title="Track your application">
        Enter the application ID shown after you submit. CodeXa will issue account credentials directly when applicant accounts become available.
      </Title>
      <div className="tracking-grid">
        <form className="panel tracking-panel" onSubmit={lookup}>
          <h2>Look up your application</h2>
          <label className="field">
            Application ID
            <input
              type="text" required disabled={loading} value={id} autoCapitalize="characters" autoComplete="off"
              spellCheck={false} maxLength={64} aria-describedby="tracking-help"
              onChange={event => {
                setId(event.target.value);
                setResult(null);
                setSearched(false);
                setError("");
              }}
              placeholder="CXA-FSE-…"
            />
          </label>
          <button className="button" type="submit" disabled={loading || mode === "disabled"}>{loading ? "Checking…" : "Check status"}</button>
          <p className="fine" id="tracking-help">{mode === "preview" ? "Preview IDs work in the browser where you submitted the form." : mode === "live" ? "Use the ID on your receipt. Keep it private." : "Live tracking has not been enabled."}</p>
          {error && <p role="alert" className="error">{error}</p>}
        </form>
        <div className="panel tracking-panel" aria-live="polite" aria-atomic="true">
          {liveResult ? (
            <><Badge>{liveResult.status.replaceAll("_", " ")}</Badge><h2>{findDomain(liveResult.domain)?.name}</h2><dl className="tracking-details"><div><dt>Application ID</dt><dd><code>{liveResult.reference}</code></dd></div><div><dt>Batch</dt><dd>{liveResult.batch}</dd></div><div><dt>Current stage</dt><dd>{stages[liveResult.stage - 1]}</dd></div></dl></>
          ) : result ? (
            <>
              <Badge>Saved in this browser</Badge>
              <h2>{findDomain(result.domain)?.name}</h2>
              <dl className="tracking-details">
                <div><dt>Application ID</dt><dd><code>{result.id}</code></dd></div>
                <div><dt>Current stage</dt><dd>Demo application submitted</dd></div>
              </dl>
              <p>No official review status is available in this preview.</p>
            </>
          ) : searched ? (
            <><h2>Application not found</h2><p>{mode === "preview" ? "Double-check the ID and use the browser where you submitted the form." : "Double-check the ID on your receipt."}</p></>
          ) : (
            <><h2>Waiting for an application ID</h2><p>Still choosing a track?</p><Button href="/apply" secondary>Start an application</Button></>
          )}
        </div>
      </div>
    </PageContainer>
  );
}

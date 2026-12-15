"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { steps } from "../../config/application.config";
import type { LiveBatch, LivePolicies } from "../../types/admissions";
import { useApplicationForm } from "../../hooks/useApplicationForm";
import { formProgress } from "../../lib/progress";
import type { Domain } from "../../types/application";
import { PageContainer } from "../layout/PageContainer";
import { Arrow } from "../ui/icons";
import { Alert, Skeleton } from "../ui/States";
import { ProgressBar } from "../ui/Progress";
import { ApplicationReceipt } from "./ApplicationReceipt";
import { ApplicationStepper } from "./ApplicationStepper";
import { ApplicationReview } from "./ApplicationReview";
import { StepFields } from "./StepFields";
import { LiveConfirmation, LiveDocuments } from "./LiveApplicationFields";
import { DocumentUpload } from "./DocumentUpload";
import {
  PersonalInformation,
  Education,
  TechnicalProfile,
  DomainQuestions,
  Availability,
} from "./steps";

const formSteps = [
  PersonalInformation,
  Education,
  TechnicalProfile,
  DomainQuestions,
  Availability,
  DocumentUpload,
  ApplicationReview,
];

const stepNotes = [
  "Add your name, contact details, and preferred language.",
  "Tell us where you study or where you most recently studied.",
  "Share your skills, experience, and any projects you’d like to show.",
  "Answer the questions for your chosen internship track.",
  "Let us know when you’re available and what you’d like to learn.",
  "Choose a fictional resume or use the demo document.",
  "Check your answers before you generate an application ID.",
];

const advanceDelay = 2200;

export function ApplicationPage({ domain, batches, policies }: { domain: Domain; batches?: LiveBatch[]; policies?: LivePolicies }) {
  const { draft, furthestStep, storageError, error, goTo, setValue, selectResume, next, stepError, batch, files, selectLiveFile, submitting } =
    useApplicationForm(domain, batches);
  const heading = useRef<HTMLHeadingElement>(null);
  const form = useRef<HTMLFormElement>(null);
  const [armedStep, setArmedStep] = useState<number | null>(null);
  const previousStep = useRef<number | undefined>(undefined);
  const current = draft?.step;

  useEffect(() => {
    if (current !== undefined && previousStep.current !== undefined && previousStep.current !== current) {
      heading.current?.focus();
    }
    previousStep.current = current;
  }, [current]);

  const readyToAdvance = Boolean(
    draft && !draft.submitted && !storageError && draft.step === armedStep &&
    draft.step < steps.length - 1 && !stepError,
  );

  useEffect(() => {
    if (!readyToAdvance) return;
    const timer = window.setTimeout(() => {
      setArmedStep(null);
      if (!document.hidden) form.current?.requestSubmit();
    }, advanceDelay);
    return () => window.clearTimeout(timer);
  }, [readyToAdvance, draft]);

  function selectStep(step: number) {
    setArmedStep(null);
    goTo(step);
  }

  if (!draft) return <PageContainer><Skeleton label="Loading application draft" /></PageContainer>;
  if (draft.submitted) return <ApplicationReceipt id={draft.id} track={domain.name} live={!!batches} />;

  const { step, values } = draft;
  const Step = formSteps[step];

  return (
    <section className="wrap section application-page">
      <header className="application-heading">
        <Link href="/apply" className="application-back">← All internship tracks</Link>
        <h1>Internship application</h1>
        <p>{domain.name}</p>
        <p className="application-flow-note">Sections advance automatically once your required answers are valid. You can pause to keep editing.</p>
      </header>
      <form
        ref={form}
        onSubmit={(event) => { setArmedStep(null); next(event); }}
        onFocus={(event) => {
          if (event.target.matches("input, select, textarea")) setArmedStep(null);
        }}
        className="application-form"
        aria-labelledby="current-application-step"
      >
        <div className="application-form-progress">
          <ApplicationStepper current={step} furthest={furthestStep} onSelect={selectStep} />
          <ProgressBar percentage={formProgress(step)} />
        </div>
        <div className="application-form-body">
          <div className="application-step" key={step}>
            <div className="application-step-header">
              <h2 id="current-application-step" ref={heading} tabIndex={-1}>
                <span>Step {step + 1} of {steps.length}</span> {steps[step]}
              </h2>
              <p>{stepNotes[step]}</p>
            </div>
            {batches && step === 4 ? (
              <StepFields step={step} domain={domain} values={values} batches={batches}
                setValue={(name, value) => { setArmedStep(step); setValue(name, value); }} />
            ) : batches && step === 5 ? (
              batch && <LiveDocuments batch={batch} files={files} onFile={(kind, file) => { setArmedStep(step); selectLiveFile(kind, file); }} />
            ) : batches && step === 6 ? (
              batch && policies && <>
                <ApplicationReview domain={domain} values={{ ...values, "Preferred batch": batch.name }} setValue={setValue} demo={false} />
                <LiveConfirmation batch={batch} email={values["Email address"]} policies={policies} />
              </>
            ) : (
              <Step domain={domain} values={values}
                setValue={(name, value) => { setArmedStep(step); setValue(name, value); }}
                onFile={(file) => { setArmedStep(step); selectResume(file); }} />
            )}
          </div>
          {(error || storageError) && (
            <Alert error>{error || "Unable to save this draft in your browser."}</Alert>
          )}
        </div>
        <div className="application-actions">
          <button type="button" className="button secondary" disabled={!step || submitting} onClick={() => selectStep(step - 1)}>
            Back
          </button>
          <div className="application-auto-status">
            <p role="status">{readyToAdvance ? "Continuing automatically…" : ""}</p>
            {readyToAdvance && (
              <button type="button" onClick={() => setArmedStep(null)}>Stay on this step</button>
            )}
          </div>
          <button type="submit" className="button" disabled={submitting}>
            {submitting ? "Submitting…" : step === steps.length - 1 ? (batches ? "Submit application" : "Submit demo application") : "Save & continue"}
            <Arrow />
          </button>
        </div>
      </form>
      <div className="application-meta">
        <p>{batches ? "Keep this tab open while you finish your application." : "Demo. Use fictional details. Drafts stay in this browser."}</p>
        <Link href="/track" className="text-link">Track an existing application <Arrow /></Link>
      </div>
    </section>
  );
}

"use client";
import { steps } from "../../config/application.config";
import { useApplicationForm } from "../../hooks/useApplicationForm";
import { formProgress } from "../../lib/progress";
import type { Domain } from "../../types/application";
import { PageContainer } from "../layout/PageContainer";
import { Alert, Skeleton } from "../ui/States";
import { Button, Title } from "../ui/primitives";
import { ProgressBar, Stepper } from "../ui/Progress";
import { ApplicationReview } from "./ApplicationReview";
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

export function ApplicationPage({ domain }: { domain: Domain }) {
  const { draft, storageError, error, goTo, setValue, selectResume, next } =
    useApplicationForm(domain);
  if (!draft)
    return (
      <PageContainer>
        <Skeleton label="Loading application draft" />
      </PageContainer>
    );
  if (draft.submitted)
    return (
      <PageContainer>
        <Title title="Demo application saved">
          {domain.name} · {draft.id}
        </Title>
        <p>This record is stored in this browser.</p>
        <Button href="/dashboard">Open dashboard</Button>
      </PageContainer>
    );

  const { step, values } = draft;
  const Step = formSteps[step];
  return (
    <PageContainer>
      <Title title="Your application">{domain.name}</Title>
      <div className="notice">
        Use fictional details. This demo saves text in your browser and sends no
        applications or files.
      </div>
      <div className="application-grid">
        <Stepper steps={steps} current={step} onSelect={goTo} />
        <form onSubmit={next} className="panel form-panel">
          <ProgressBar percentage={formProgress(step)} />
          <h2>
            Step {step + 1} of {steps.length} · {steps[step]}
          </h2>
          <Step
            key={step}
            domain={domain}
            values={values}
            setValue={setValue}
            onFile={selectResume}
          />
          {(error || storageError) && (
            <Alert error>
              {error || "Unable to save this draft in your browser."}
            </Alert>
          )}
          <div className="form-actions">
            <button
              type="button"
              className="button secondary"
              disabled={!step}
              onClick={() => goTo(step - 1)}
            >
              Back
            </button>
            <button type="submit" className="button">
              {step === steps.length - 1
                ? "Submit demo application"
                : "Save & continue"}
            </button>
          </div>
        </form>
      </div>
    </PageContainer>
  );
}

"use client";
import type { ComponentType } from "react";
import { modules, type DashboardSection } from "../../config/dashboard.config";
import { findDomain } from "../../config/domains.config";
import { useActiveApplication } from "../../hooks/useApplicationDraft";
import { DashboardLayout } from "../layout/DashboardLayout";
import type { DashboardContext } from "./types";
import { BatchDetails } from "./BatchDetails";
import { AssessmentOverview } from "../assessments/AssessmentOverview";
import { AssessmentResults } from "../assessments/AssessmentResults";
import { InterviewOverview } from "../interviews/InterviewOverview";
import { Documents } from "./Documents";
import { SelectionStatus } from "./SelectionStatus";
import { Payments } from "../payments/Payments";
import { OfferLetter } from "../offer-letter/OfferLetter";
import { Onboarding } from "../onboarding/Onboarding";
import { Notifications } from "./Notifications";
import { Settings } from "./Settings";
import { Security } from "./Security";
import { Overview } from "./Overview";
import { MyApplication } from "./MyApplication";
import { ApplicationProgress } from "./ApplicationProgress";
import { InternshipDomain } from "./InternshipDomain";
import { Support } from "./Support";
import { Profile } from "./Profile";

const sections: Record<DashboardSection, ComponentType<DashboardContext>> = {
  "": Overview,
  application: MyApplication,
  progress: ApplicationProgress,
  domain: InternshipDomain,
  batch: BatchDetails,
  assessments: AssessmentOverview,
  results: AssessmentResults,
  interview: InterviewOverview,
  documents: Documents,
  selection: SelectionStatus,
  payments: Payments,
  "offer-letter": OfferLetter,
  onboarding: Onboarding,
  notifications: Notifications,
  support: Support,
  profile: Profile,
  settings: Settings,
  security: Security,
};

export function DashboardPage({ section }: { section: DashboardSection }) {
  const draft = useActiveApplication();
  const domain = draft ? findDomain(draft.domain) : undefined;
  const submitted = !!draft?.submitted;
  const Module = sections[section];
  const title = modules.find(([slug]) => slug === section)?.[1] ?? "Overview";
  return (
    <DashboardLayout
      section={section}
      title={title}
      applicant={draft?.values["Full name"]}
      action={
        submitted
          ? undefined
          : {
              href: domain ? "/apply/" + domain.code : "/domains",
              label: draft ? "Continue application" : "Explore internships",
            }
      }
    >
      <Module draft={draft} domain={domain} submitted={submitted} />
    </DashboardLayout>
  );
}

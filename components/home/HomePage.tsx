import { Hero } from "./Hero";
import {
  AdmissionAnnouncement,
  ApplicationCallToAction,
  InternshipDomains,
  ProgramStats,
  SelectionProcess,
} from "./ProgramSections";

export function HomePage() {
  return (
    <>
      <Hero />
      <ProgramStats />
      <AdmissionAnnouncement />
      <InternshipDomains />
      <SelectionProcess />
      <ApplicationCallToAction />
    </>
  );
}

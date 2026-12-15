import { Hero } from "./Hero";
import {
  AdmissionAnnouncement,
  ApplicationCallToAction,
  InternshipDomains,
  ProgramStats,
  SelectionProcess,
} from "./ProgramSections";

export function HomePage({ preview = true }: { preview?: boolean }) {
  return (
    <>
      <Hero />
      <div className="home-sections">
        <ProgramStats />
        {preview && <AdmissionAnnouncement />}
        <InternshipDomains />
        <SelectionProcess />
        <ApplicationCallToAction />
      </div>
    </>
  );
}

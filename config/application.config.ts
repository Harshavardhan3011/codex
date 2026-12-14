import type { Field } from "../types/application";
import { demoBatch } from "./batches.config";
export const steps = [
  "Personal information",
  "Education",
  "Technical profile",
  "Domain questions",
  "Availability",
  "Documents",
  "Review & submit",
];
const f = (name: string, optional = false, type = "text"): Field => ({
  name,
  optional,
  type,
});
const select = (name: string, choices: string[], optional = false): Field => ({
  name,
  choices,
  optional,
});
export const fields: Field[][] = [
  [
    f("Full name"),
    f("Email address", false, "email"),
    f("Mobile number", false, "tel"),
    f("WhatsApp number", true, "tel"),
    f("Country"),
    f("State"),
    f("District / City"),
    f("Preferred communication language"),
  ],
  [
    f("College / University name"),
    f("College roll number", true),
    f("Qualification"),
    f("Degree"),
    f("Branch / Department"),
    f("Academic year"),
    f("Current semester", true),
    f("Graduation year", false, "number"),
    f("CGPA / Percentage", true),
    select("Current student / Graduate", ["Current student", "Graduate"]),
  ],
  [
    f("Programming languages known"),
    f("Technical skills"),
    select("Experience level", [
      "Complete Beginner",
      "Beginner",
      "Intermediate",
      "Advanced",
    ]),
    f("Previous internship experience", true),
    f("Previous projects", true),
    f("Project links", true, "url"),
    f("GitHub profile", true, "url"),
    f("LinkedIn profile", true, "url"),
    f("Portfolio website", true, "url"),
    f("Technical certifications", true),
  ],
  [],
  [
    select("Preferred batch", ["Dates not announced"]),
    f("Daily available hours", false, "number"),
    f("Preferred session time"),
    select("Laptop / Desktop availability", ["Yes", "No"]),
    select("Internet availability", ["Yes", "No"]),
    f("Preferred learning language"),
    select("Availability for live sessions", ["Yes", "No"]),
    f("College examination schedule", true),
    f("Reason for joining CodeXa", false, "textarea"),
    f("Internship expectations", false, "textarea"),
    f("Career goals", true, "textarea"),
  ],
  [],
  [],
];

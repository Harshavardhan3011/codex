import { expect, test } from "@playwright/test";
import { admissionLabels } from "../config/admissions.config";
import { domains } from "../config/domains.config";
import { feeRows, totalFee } from "../config/fees.config";
import { formProgress, stageState } from "../lib/progress";
import { validateResume, validateStep } from "../schemas/application";
import { admissionAction } from "../services/admissions";
import { applications, blankDraft } from "../services/applications";

test("all eight admission labels, fees, and application progress", () => {
  for (const status of Object.keys(
    admissionLabels,
  ) as (keyof typeof admissionLabels)[]) {
    expect(admissionAction(status, "fse").label).toBe(admissionLabels[status]);
  }
  expect(admissionAction("OPEN", "fse").href).toBe("/apply/fse");
  expect(admissionAction("CLOSED", "fse").href).toBeUndefined();
  expect(admissionAction("ALREADY_APPLIED", "fse").href).toBe("/track");
  expect(totalFee).toBe(450);
  expect(feeRows().map(([, value]) => value)).toEqual(["₹150", "₹300", "₹450"]);
  expect(formProgress(0)).toBe(14);
  expect(formProgress(6)).toBe(100);
  expect(stageState(2, true)).toBe("Under review");
  expect(stageState(3, true)).toBe("Locked");
});

test("catalog counts and step-specific validation", () => {
  expect(domains.map((domain) => domain.code)).toEqual([
    "fse",
    "aia",
    "cse",
    "dia",
    "cde",
  ]);
  expect(
    domains.reduce((count, domain) => count + domain.curriculum.length, 0),
  ).toBe(70);
  expect(
    domains.reduce((count, domain) => count + domain.questions.length, 0),
  ).toBe(30);
  for (const domain of domains) {
    expect(validateStep(3, domain, {})).toBeTruthy();
    expect(
      validateStep(
        3,
        domain,
        Object.fromEntries(
          domain.questions.map((prompt) => [prompt, "Fictional response"]),
        ),
      ),
    ).toBeNull();
  }
  expect(
    validateResume({ name: "file.pdf", type: "application/pdf", size: 100 }),
  ).toBe(true);
  expect(
    validateResume({ name: "file.pdf", type: "text/plain", size: 100 }),
  ).toBe(false);
  expect(
    validateResume({
      name: "file.pdf",
      type: "application/pdf",
      size: 6 * 1024 * 1024,
    }),
  ).toBe(false);
});

test("legacy storage recovery, submitted draft protection, corrupt storage, and domain isolation", () => {
  const stored = new Map<string, string>();
  const storage = {
    getItem: (key: string) => stored.get(key) ?? null,
    setItem: (key: string, value: string) => {
      stored.set(key, value);
    },
  };
  const repo = applications(storage);
  const legacy = {
    ...blankDraft("fse"),
    step: 2,
    values: { "Full name": "Fictional applicant" },
  };
  stored.set("codexa-preview-draft-v1", JSON.stringify(legacy));
  expect(repo.read("fse")).toEqual(legacy);
  expect(repo.read("cde")).toBeNull();
  expect(repo.save(blankDraft("cde"))).toBe(true);
  expect(repo.active()?.domain).toBe("cde");
  expect(repo.read("fse")).toEqual(legacy);
  expect(repo.save({ ...legacy, submitted: true, id: "DEMO-FSE" })).toBe(true);
  expect(repo.save(blankDraft("fse"))).toBe(false);
  expect(repo.read("fse")?.id).toBe("DEMO-FSE");
  stored.set("codexa-preview-draft-v2:aia", "{bad json");
  expect(repo.read("aia")).toBeNull();
});

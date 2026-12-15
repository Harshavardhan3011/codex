import type { domains } from "../config/domains.config";
import type { stages } from "../config/selection.config";

export type Domain = (typeof domains)[number];
export type ApplicationStage = (typeof stages)[number];
export interface Field {
  name: string;
  type?: string;
  optional?: boolean;
  choices?: string[];
  choiceLabels?: Record<string, string>;
}
export interface ApplicationDraft {
  domain: string;
  step: number;
  furthestStep?: number;
  values: Record<string, string>;
  submitted: boolean;
  id: string;
}
export type Application = ApplicationDraft & { submitted: true };

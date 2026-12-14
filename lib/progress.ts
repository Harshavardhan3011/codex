import { steps } from "../config/application.config";
export const formProgress = (step: number) =>
  Math.round(((step + 1) / steps.length) * 100);
export const stageState = (index: number, submitted: boolean) =>
  submitted && index < 2
    ? "Completed"
    : submitted && index === 2
      ? "Under review"
      : "Locked";

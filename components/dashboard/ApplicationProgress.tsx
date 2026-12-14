import { stages } from "../../config/selection.config";
import { stageState } from "../../lib/progress";
import { Check } from "../ui/icons";
import type { DashboardContext } from "./types";

export function Timeline({ submitted }: { submitted: boolean }) {
  return (
    <div className="timeline">
      {stages.map((name, index) => {
        const state = stageState(index, submitted);
        return (
          <div
            key={name}
            className={
              state === "Completed"
                ? "done"
                : state === "Under review"
                  ? "active"
                  : undefined
            }
          >
            <span>{state === "Completed" ? <Check /> : index + 1}</span>
            <strong>{name}</strong>
            <small>{state}</small>
          </div>
        );
      })}
    </div>
  );
}
export function ApplicationProgress({ submitted }: DashboardContext) {
  return (
    <div className="panel">
      <Timeline submitted={submitted} />
    </div>
  );
}

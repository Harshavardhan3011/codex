import { steps } from "../../config/application.config";
import { Check } from "../ui/icons";

const shortLabels = ["Profile", "Education", "Skills", "Questions", "Availability", "Documents", "Review"];

export function ApplicationStepper({ current, furthest, onSelect }: {
  current: number;
  furthest: number;
  onSelect: (step: number) => void;
}) {
  return (
    <nav className="application-rail" aria-label="Application steps">
      {steps.map((step, index) => (
        <button
          type="button"
          className="application-rail-button"
          key={step}
          aria-label={step}
          aria-current={index === current ? "step" : undefined}
          data-visited={index < furthest ? "true" : undefined}
          disabled={index > furthest}
          onClick={() => onSelect(index)}
        >
          <span className="application-step-number" aria-hidden="true">
            {index < furthest && index !== current ? <Check /> : String(index + 1).padStart(2, "0")}
          </span>
          <span className="application-tab-label" aria-hidden="true">{shortLabels[index]}</span>
        </button>
      ))}
    </nav>
  );
}

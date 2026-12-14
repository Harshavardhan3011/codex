import { Check } from "./icons";

export function ProgressBar({ percentage }: { percentage: number }) {
  return (
    <>
      <div className="form-progress">
        <span>Application progress</span>
        <span>{percentage}%</span>
      </div>
      <div
        className="progress-bar"
        role="progressbar"
        aria-label="Application steps"
        aria-valuenow={percentage}
      >
        <i style={{ width: percentage + "%" }} />
      </div>
    </>
  );
}

export function Stepper({
  steps,
  current,
  onSelect,
}: {
  steps: readonly string[];
  current: number;
  onSelect: (step: number) => void;
}) {
  return (
    <aside className="panel step-list">
      <h3>Application steps</h3>
      {steps.map((label, index) => (
        <button
          type="button"
          key={label}
          aria-current={index === current ? "step" : undefined}
          disabled={index > current}
          onClick={() => onSelect(index)}
          className={index === current ? "current" : ""}
        >
          <span>{index < current ? <Check /> : index + 1}</span>
          {label}
        </button>
      ))}
    </aside>
  );
}

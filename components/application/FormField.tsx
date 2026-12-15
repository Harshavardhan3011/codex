import { useId } from "react";
import type { Field } from "../../types/application";

export function InputField({ field, value, onChange }: {
  field: Field;
  value: string;
  onChange: (value: string) => void;
}) {
  const id = useId();
  const label = <>{field.name}{field.optional ? <small> · Optional</small> : <b aria-hidden="true"> *</b>}</>;

  if (field.choices) {
    return (
      <fieldset className="field choice-field">
        <legend>{label}</legend>
        <div className="choice-options">
          {field.choices.map(choice => (
            <label className="choice-button" key={choice}>
              <input
                type="radio"
                name={id}
                value={choice}
                required={!field.optional}
                checked={value === choice}
                onChange={() => onChange(choice)}
              />
              <span>{field.choiceLabels?.[choice] ?? choice}</span>
            </label>
          ))}
        </div>
      </fieldset>
    );
  }

  return (
    <label className="field" htmlFor={id}>
      <span>{label}</span>
      {field.type === "textarea" ? (
        <textarea id={id} required={!field.optional} value={value}
          onChange={event => onChange(event.target.value)} placeholder="Enter your response" />
      ) : (
        <input
          id={id} required={!field.optional} type={field.type || "text"}
          step={field.type === "number" && field.name === "Daily available hours" ? "any" : undefined}
          value={value} onChange={event => onChange(event.target.value)}
          placeholder={"Enter " + field.name.toLowerCase()}
        />
      )}
    </label>
  );
}

import type { Field } from "../../types/application";
export function InputField({
  field,
  value,
  onChange,
}: {
  field: Field;
  value: string;
  onChange: (v: string) => void;
}) {
  const id = field.name.replace(/[^a-z0-9]/gi, "-");
  return (
    <label className="field" htmlFor={id}>
      <span>
        {field.name}
        {field.optional ? <small> · Optional</small> : <b> *</b>}
      </span>
      {field.choices ? (
        <select
          id={id}
          required={!field.optional}
          value={value}
          onChange={(e) => onChange(e.target.value)}
        >
          <option value="">Select an option</option>
          {field.choices.map((x) => (
            <option key={x}>{x}</option>
          ))}
        </select>
      ) : field.type === "textarea" ? (
        <textarea
          id={id}
          required={!field.optional}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Enter your response"
        />
      ) : (
        <input
          id={id}
          required={!field.optional}
          type={field.type || "text"}
          step={
            field.type === "number" && field.name === "Daily available hours"
              ? "any"
              : undefined
          }
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={"Enter " + field.name.toLowerCase()}
        />
      )}
    </label>
  );
}

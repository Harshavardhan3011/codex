import type { Domain } from "../../types/application";
import { fieldsForStep } from "../../schemas/application";
import { InputField } from "./FormField";

export interface StepProps {
  domain: Domain;
  values: Record<string, string>;
  setValue: (name: string, value: string) => void;
}

export function StepFields({
  step,
  domain,
  values,
  setValue,
  batches,
}: StepProps & { step: number; batches?: { id: string; name: string }[] }) {
  return (
    <div className={step === 3 ? "form-grid single" : "form-grid"}>
      {fieldsForStep(step, domain, batches).map((field) => (
        <InputField
          key={field.name}
          field={field}
          value={values[field.name] ?? ""}
          onChange={(value) => setValue(field.name, value)}
        />
      ))}
    </div>
  );
}

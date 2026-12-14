import { StepFields, type StepProps } from "../StepFields";

export function TechnicalProfile(props: StepProps) {
  return <StepFields {...props} step={2} />;
}

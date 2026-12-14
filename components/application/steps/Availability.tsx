import { StepFields, type StepProps } from "../StepFields";

export function Availability(props: StepProps) {
  return <StepFields {...props} step={4} />;
}

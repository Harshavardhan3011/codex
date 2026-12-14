import { Details } from "../ui/Details";

export function Security() {
  return (
    <Details
      rows={[
        ["Authentication", "Unavailable in this preview"],
        ["Two-factor authentication and sessions", "Unavailable"],
      ]}
    />
  );
}

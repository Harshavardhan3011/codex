import { Details } from "../ui/Details";

export function Settings() {
  return (
    <Details
      rows={[
        ["Theme", "CodeXa dark theme"],
        ["Notifications", "Unavailable in this preview"],
      ]}
    />
  );
}

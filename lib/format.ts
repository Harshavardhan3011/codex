export function formatDate(isoDate?: string) {
  if (!isoDate) return "Not announced";
  const date = new Date(isoDate);
  return Number.isNaN(date.getTime())
    ? "Not announced"
    : new Intl.DateTimeFormat("en-IN", {
        dateStyle: "medium",
        timeZone: "Asia/Kolkata",
      }).format(date);
}

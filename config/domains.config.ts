import data from "../lib/domains.json";
export const domains = data;
export const findDomain = (code: string) =>
  domains.find((domain) => domain.code === code);

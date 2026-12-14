export const primaryLinks = [
  ["/domains", "Domains"],
  ["/batches", "Batches"],
  ["/selection-process", "Selection"],
  ["/fees", "Fees"],
  ["/track", "Track application"],
] as const;
export const exploreLinks = [
  "about",
  "domains",
  "batches",
  "eligibility",
  "benefits",
  "certification",
];
export const resourceLinks = [
  "selection-process",
  "fees",
  "faq",
  "policies",
  "contact",
  "track",
];
export const authRoutes = ["login", "register", "forgot-password"] as const;
export type AuthMode = (typeof authRoutes)[number];

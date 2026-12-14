import { domains } from "./domains.config";
import type { Question } from "../types/workspace";

// Separate question banks are reserved for each domain. Application prompts are kept in the domain catalog.
export const assessmentBanks: ReadonlyMap<string, readonly Question[]> =
  new Map(domains.map((domain) => [domain.code, []]));

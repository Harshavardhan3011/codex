import { domains, findDomain } from "../config/domains.config";
import { demoBatch } from "../config/batches.config";

export const catalog = {
  listDomains: () => domains,
  findDomain,
  listBatches: () => [demoBatch],
};

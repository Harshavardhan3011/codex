import { adminCatalog, updateCatalog } from "../../../../services/server/admin";
import { liveOnly } from "../../../../services/server/config";
import { failure, json, readObject } from "../../../../services/server/http";

export async function GET(request: Request) {
  try { liveOnly(); return json(await adminCatalog(request)); }
  catch (error) { return failure(error); }
}
export async function PATCH(request: Request) {
  try { liveOnly(); return json(await updateCatalog(request, await readObject(request, 24_000))); }
  catch (error) { return failure(error); }
}

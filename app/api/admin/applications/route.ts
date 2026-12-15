import { adminApplications } from "../../../../services/server/admin";
import { liveOnly } from "../../../../services/server/config";
import { failure, json } from "../../../../services/server/http";

export async function GET(request: Request) {
  try { liveOnly(); return json(await adminApplications(request)); }
  catch (error) { return failure(error); }
}

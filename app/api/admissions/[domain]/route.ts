import { publicAdmissions } from "../../../../services/server/admissions";
import { liveOnly } from "../../../../services/server/config";
import { failure, json } from "../../../../services/server/http";

export async function GET(_: Request, { params }: { params: Promise<{ domain: string }> }) {
  try { liveOnly(); return json(await publicAdmissions((await params).domain)); }
  catch (error) { return failure(error); }
}

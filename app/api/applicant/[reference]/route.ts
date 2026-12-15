import { liveOnly } from "../../../../services/server/config";
import { applicantWorkspace } from "../../../../services/server/applicant";
import { failure, json } from "../../../../services/server/http";

export async function GET(request: Request, { params }: { params: Promise<{ reference: string }> }) {
  try { liveOnly(); return json(await applicantWorkspace(request, (await params).reference)); }
  catch (error) { return failure(error); }
}

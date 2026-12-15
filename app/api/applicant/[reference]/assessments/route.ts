import { centralIdentity } from "../../../../../services/server/identity";
import { liveOnly, ServiceError } from "../../../../../services/server/config";
import { failure, json, readObject } from "../../../../../services/server/http";
import { idPattern } from "../../../../../services/server/admissions";
import { rpc } from "../../../../../services/server/supabase";

const uuid = /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i;
export async function POST(request: Request, { params }: { params: Promise<{ reference: string }> }) {
  try {
    liveOnly();
    const identity = await centralIdentity(request);
    const { reference } = await params;
    const { scheduleId } = await readObject(request);
    if (!idPattern.test(reference) || typeof scheduleId !== "string" || !uuid.test(scheduleId)) {
      throw new ServiceError(400, "Invalid assessment request.");
    }
    return json(await rpc("codexa_start_assessment", { p_user: identity.id, p_reference: reference, p_schedule: scheduleId }));
  } catch (error) { return failure(error); }
}

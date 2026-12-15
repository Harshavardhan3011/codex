import { centralAdmin } from "../../../../../../services/server/admin";
import { acknowledge, idPattern } from "../../../../../../services/server/admissions";
import { liveOnly, ServiceError } from "../../../../../../services/server/config";
import { failure, json } from "../../../../../../services/server/http";
import { database } from "../../../../../../services/server/supabase";

export async function POST(request: Request, { params }: { params: Promise<{ reference: string }> }) {
  try {
    liveOnly();
    const actor = await centralAdmin(request);
    if (actor.role === "reviewer") throw new ServiceError(403, "You do not have access to this operation.");
    const { reference } = await params;
    if (!idPattern.test(reference)) throw new ServiceError(404, "Application not found.");
    const [application] = await database<{ id: string; reference: string; email: string }[]>(
      "/rest/v1/codexa_applications?" + new URLSearchParams({ select: "id,reference,email", reference: "eq." + reference, limit: "1" }),
    );
    if (!application) throw new ServiceError(404, "Application not found.");
    await acknowledge(application);
    return json({ acknowledged: true });
  } catch (error) { return failure(error); }
}

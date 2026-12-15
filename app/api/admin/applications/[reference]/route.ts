import { adminApplications, review } from "../../../../../services/server/admin";
import { liveOnly, ServiceError } from "../../../../../services/server/config";
import { failure, json, readObject } from "../../../../../services/server/http";

type Context = { params: Promise<{ reference: string }> };
export async function GET(request: Request, { params }: Context) {
  try {
    liveOnly();
    const [row] = await adminApplications(request, (await params).reference);
    if (!row) throw new ServiceError(404, "Application not found.");
    return json(row);
  } catch (error) { return failure(error); }
}
export async function PATCH(request: Request, { params }: Context) {
  try { liveOnly(); return json(await review(request, (await params).reference, await readObject(request))); }
  catch (error) { return failure(error); }
}

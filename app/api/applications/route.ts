import { submitApplication } from "../../../services/server/admissions";
import { liveOnly, ServiceError } from "../../../services/server/config";
import { boundedBody, failure, json } from "../../../services/server/http";

export async function POST(request: Request) {
  try {
    liveOnly();
    const body = await boundedBody(request, 4 * 1024 * 1024);
    const form = await body.formData().catch(() => { throw new ServiceError(400, "Invalid application data."); });
    const receipt = await submitApplication(form);
    return json(receipt, receipt.replayed ? 200 : 201);
  } catch (error) { return failure(error); }
}

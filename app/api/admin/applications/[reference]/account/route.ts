import { linkApplicant } from "../../../../../../services/server/applicant";
import { liveOnly } from "../../../../../../services/server/config";
import { failure, json, readObject } from "../../../../../../services/server/http";

export async function POST(request: Request, { params }: { params: Promise<{ reference: string }> }) {
  try {
    liveOnly();
    const { userId } = await readObject(request);
    return json(await linkApplicant(request, (await params).reference, userId));
  } catch (error) { return failure(error); }
}

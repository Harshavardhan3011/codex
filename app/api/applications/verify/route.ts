import { issueVerification } from "../../../../services/server/admissions";
import { liveOnly } from "../../../../services/server/config";
import { failure, json, readObject } from "../../../../services/server/http";

export async function POST(request: Request) {
  try {
    liveOnly();
    await issueVerification((await readObject(request)).email);
    return json({ sent: true }, 202);
  } catch (error) { return failure(error); }
}

import { publicTracking } from "../../../../services/server/admissions";
import { liveOnly } from "../../../../services/server/config";
import { failure, json, readObject } from "../../../../services/server/http";

export async function POST(request: Request) {
  try {
    liveOnly();
    const status = await publicTracking((await readObject(request)).reference);
    return status ? json(status) : json({ error: "Application not found." }, 404);
  } catch (error) { return failure(error); }
}

import { centralIdentity } from "../../../../../services/server/identity";
import { liveOnly, ServiceError } from "../../../../../services/server/config";
import { failure, json, readObject } from "../../../../../services/server/http";
import { rpc } from "../../../../../services/server/supabase";

const uuid = /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i;
export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    liveOnly();
    const identity = await centralIdentity(request);
    const { id } = await params;
    const input = await readObject(request, 48_000);
    if (!uuid.test(id)) throw new ServiceError(400, "Invalid assessment attempt.");
    const submitting = input.submit === true;
    if (!submitting && (typeof input.questionId !== "string" || !uuid.test(input.questionId) || typeof input.answer !== "string" || input.answer.length > 8000)) {
      throw new ServiceError(400, "Invalid answer.");
    }
    return json(await rpc("codexa_update_attempt", { p_user: identity.id, p_attempt: id,
      p_question: submitting ? null : input.questionId, p_answer: submitting ? null : input.answer, p_submit: submitting }));
  } catch (error) { return failure(error); }
}

import { downloadDocument } from "../../../../../../../services/server/admin";
import { liveOnly } from "../../../../../../../services/server/config";
import { failure } from "../../../../../../../services/server/http";

export async function GET(request: Request, { params }: { params: Promise<{ reference: string; kind: string }> }) {
  try {
    liveOnly();
    const { reference, kind } = await params;
    return await downloadDocument(request, reference, kind);
  } catch (error) { return failure(error); }
}

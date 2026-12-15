import "server-only";
import { ServiceError } from "./config";

export function json(data: unknown, status = 200) {
  return Response.json(data, { status, headers: { "Cache-Control": "no-store" } });
}

export function failure(error: unknown) {
  return error instanceof ServiceError
    ? json({ error: error.message }, error.status)
    : json({ error: "The application service is temporarily unavailable." }, 503);
}

export async function boundedBody(request: Request, limit: number) {
  const declared = Number(request.headers.get("content-length"));
  if (declared > limit) throw new ServiceError(413, "The request is too large.");
  const chunks: Uint8Array<ArrayBuffer>[] = [];
  const reader = request.body?.getReader();
  let size = 0;
  if (reader) {
    try {
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        size += value.byteLength;
        if (size > limit) {
          await reader.cancel();
          throw new ServiceError(413, "The request is too large.");
        }
        chunks.push(new Uint8Array(value));
      }
    } finally { reader.releaseLock(); }
  }
  return new Response(new Blob(chunks), { headers: { "Content-Type": request.headers.get("content-type") ?? "" } });
}

export async function readObject(request: Request, limit = 8192): Promise<Record<string, unknown>> {
  const body = await boundedBody(request, limit);
  let value: unknown;
  try { value = await body.json(); } catch { throw new ServiceError(400, "Invalid request."); }
  if (!value || typeof value !== "object" || Array.isArray(value)) throw new ServiceError(400, "Invalid request.");
  return value as Record<string, unknown>;
}

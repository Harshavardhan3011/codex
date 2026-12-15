import "server-only";
import { requiredEnv, ServiceError } from "./config";

export function verifyMailConfig() {
  requiredEnv("CODEXA_RESEND_API_KEY");
  requiredEnv("CODEXA_EMAIL_FROM");
}

export async function sendMail(to: string, subject: string, text: string, key: string) {
  const replyTo = process.env.CODEXA_EMAIL_REPLY_TO?.trim();
  const response = await fetch("https://api.resend.com/emails", {
    redirect: "error",
    method: "POST",
    headers: {
      Authorization: "Bearer " + requiredEnv("CODEXA_RESEND_API_KEY"),
      "Content-Type": "application/json", "Idempotency-Key": key,
    },
    body: JSON.stringify({ from: requiredEnv("CODEXA_EMAIL_FROM"), to: [to], subject, text, reply_to: replyTo || undefined }),
    signal: AbortSignal.timeout(7_000),
  });
  if (!response.ok) throw new ServiceError(503, "We couldn’t send email right now. Try again later.");
}

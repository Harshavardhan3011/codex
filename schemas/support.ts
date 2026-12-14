export function validateSupport(subject: string, message: string) {
  return subject.trim() && message.trim()
    ? null
    : "Enter a subject and message.";
}

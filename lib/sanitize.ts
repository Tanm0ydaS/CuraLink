// lib/sanitize.ts
/**
 * Very small PHI redactor to remove emails, phone numbers, and simple IDs.
 * This is a best-effort helper — not HIPAA compliance. For production, use
 * a certified de-identification pipeline or dedicated service.
 */

export function redactPHI(text: string) {
  if (!text) return text;
  let s = text;

  // email addresses
  s = s.replace(/\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi, "[REDACTED_EMAIL]");

  // phone numbers (simple patterns: +country, parentheses, hyphens, spaces)
  s = s.replace(/(\+?\d{1,3}[-.\s]?)?(\(?\d{2,4}\)?[-.\s]?)?\d{3,4}[-.\s]?\d{3,4}/g, (m) => {
    // avoid redacting dates like 2023-02-10 by a heuristic: if there are 6+ digits, redact
    const digits = m.replace(/\D/g, "");
    if (digits.length >= 6) return "[REDACTED_PHONE]";
    return m;
  });

  // national IDs: sequences of 8+ digits (best-effort)
  s = s.replace(/\b\d{8,}\b/g, "[REDACTED_ID]");

  // remove MRNs like "MRN: xxxx"
  s = s.replace(/\bMRN[:\s]*[A-Z0-9-]{3,}\b/gi, "[REDACTED_ID]");

  return s;
}

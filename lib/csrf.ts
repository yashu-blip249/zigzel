import { randomUUID } from "crypto";

/**
 * Generate a CSRF token using crypto.randomUUID.
 */
export function generateCsrfToken(): string {
  return randomUUID();
}

/**
 * Validate a CSRF token against the session token using
 * a timing-safe comparison.
 */
export function validateCsrfToken(
  token: string,
  sessionToken: string
): boolean {
  if (!token || !sessionToken) return false;
  if (token.length !== sessionToken.length) return false;

  // Timing-safe comparison to prevent timing attacks
  let mismatch = 0;
  for (let i = 0; i < token.length; i++) {
    mismatch |= token.charCodeAt(i) ^ sessionToken.charCodeAt(i);
  }
  return mismatch === 0;
}

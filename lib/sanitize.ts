const HTML_ENTITY_MAP: Record<string, string> = {
  "&amp;": "&",
  "&lt;": "<",
  "&gt;": ">",
  "&quot;": '"',
  "&#39;": "'",
  "&#x27;": "'",
  "&#x2F;": "/",
};

/**
 * Strip HTML tags and decode common HTML entities.
 */
export function sanitizeHtml(input: string): string {
  // Remove all HTML tags
  let result = input.replace(/<[^>]*>/g, "");

  // Decode common HTML entities
  result = result.replace(
    /&(?:amp|lt|gt|quot|#39|#x27|#x2F);/g,
    (match) => HTML_ENTITY_MAP[match] ?? match
  );

  return result;
}

/**
 * Remove special characters from a search query, trim whitespace,
 * and limit to 200 characters.
 */
export function sanitizeSearchQuery(input: string): string {
  return input
    .replace(/[^\w\s-]/g, "")
    .trim()
    .slice(0, 200);
}

/**
 * Basic email validation using a regex.
 */
export function validateEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

/**
 * Remove path traversal characters and unsafe filename characters,
 * then limit to 255 characters.
 */
export function sanitizeFilename(name: string): string {
  return name
    .replace(/\.\./g, "")
    .replace(/[/\\:*?"<>|]/g, "")
    .trim()
    .slice(0, 255);
}

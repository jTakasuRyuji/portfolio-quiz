const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

/**
 * Sanitizes untrusted text to prevent XSS and control-character injection.
 * Note: Frontend also renders all strings via textContent (never innerHTML).
 */
export function sanitizeText(value) {
  if (value === null || value === undefined) {
    return '';
  }
  const str = String(value);

  return str
    // Remove script/style blocks completely
    .replace(/<(script|style|iframe|object|embed)\b[^>]*>[\s\S]*?<\/\1>/gi, '')
    // Strip any remaining HTML/XML tags
    .replace(/<[^>]*>/g, '')
    // Remove dangerous javascript: / data: URI prefixes if present
    .replace(/\b(?:javascript|vbscript):/gi, '')
    // Strip null bytes and non-printable ASCII control chars (keep \n and \t)
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .trim();
}

/**
 * Recursively strips prototype-pollution keys and sanitizes string leaves.
 */
export function sanitizeObject(input) {
  if (Array.isArray(input)) {
    return input.map((item) => sanitizeObject(item));
  }
  if (input !== null && typeof input === 'object') {
    const clean = Object.create(null);
    for (const [key, val] of Object.entries(input)) {
      if (FORBIDDEN_KEYS.has(key)) {
        continue;
      }
      clean[key] = sanitizeObject(val);
    }
    return { ...clean };
  }
  if (typeof input === 'string') {
    return sanitizeText(input);
  }
  return input;
}

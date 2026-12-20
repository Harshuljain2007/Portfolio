export const SLUG_REGEX = /^[a-z0-9-]+$/;
export const ID_REGEX = /^[a-zA-Z0-9_-]+$/;
export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function sanitizeSlugInput(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 120);
}

export function sanitizeSlug(value: string): string {
  return sanitizeSlugInput(value)
    .trim()
    .replace(/^-|-$/g, '');
}

const BARE_SCHEME_REGEX = /^[a-zA-Z][a-zA-Z0-9+.-]*:/;

/**
 * Normalizes an optional external URL (auto-prefixing https:// when users paste
 * bare domains like github.com/username or linkedin.com/in/username).
 * Returns null when the input is non-empty and unsafe or malformed.
 */
export function normalizeOptionalUrl(url: string): string | null {
  const trimmed = url.trim();
  if (!trimmed) return '';
  if (trimmed.length > 500 || /\s/.test(trimmed)) return null;
  if (trimmed.startsWith('/src/assets/') || trimmed.startsWith('/assets/')) {
    return trimmed;
  }

  let candidate = trimmed;
  if (!BARE_SCHEME_REGEX.test(candidate)) {
    // Only auto-prefix when it clearly starts with a domain name (e.g. github.com/...)
    if (/^[a-zA-Z0-9-]+(\.[a-zA-Z0-9-]+)+([/?#].*)?$/.test(candidate)) {
      candidate = `https://${candidate}`;
    } else {
      return null;
    }
  }

  try {
    const parsed = new URL(candidate);
    if (
      (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') ||
      !parsed.hostname.includes('.') ||
      parsed.toString().length > 500
    ) {
      return null;
    }
    return parsed.toString();
  } catch {
    return null;
  }
}

export function isValidOptionalUrl(url: string): boolean {
  return normalizeOptionalUrl(url) !== null;
}

export function isValidEmail(email: string): boolean {
  const trimmed = email.trim();
  return trimmed.length >= 5 && trimmed.length <= 180 && EMAIL_REGEX.test(trimmed);
}

export function isValidOptionalEmail(email: string): boolean {
  const trimmed = email.trim();
  if (!trimmed) return true;
  return isValidEmail(trimmed);
}

export function clampString(value: string, maxLength: number): string {
  return value.trim().slice(0, maxLength);
}

export function parseLineList(value: string, maxItems: number, maxItemLength = 200): string[] {
  return value
    .split('\n')
    .map((item) => item.trim().slice(0, maxItemLength))
    .filter(Boolean)
    .slice(0, maxItems);
}

export function parseCommaList(value: string, maxItems: number, maxItemLength = 60): string[] {
  return value
    .split(',')
    .map((item) => item.trim().slice(0, maxItemLength))
    .filter(Boolean)
    .slice(0, maxItems);
}

export function safeExternalHref(url: string): string | null {
  const normalized = normalizeOptionalUrl(url);
  if (!normalized || normalized.startsWith('/')) return null;
  return normalized;
}

export function resolveAssetUrl(url: string): string {
  const trimmed = url.trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('/src/assets/') || trimmed.startsWith('/assets/')) {
    const base = (import.meta.env.BASE_URL || '/').replace(/\/+$/, '');
    return `${base}${trimmed}`;
  }
  return trimmed;
}

export function formatTimestamp(ts?: { toDate?: () => Date } | null): string {
  if (!ts || typeof ts.toDate !== 'function') return '';
  try {
    return ts.toDate().toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  } catch {
    return '';
  }
}

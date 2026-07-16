/**
 * Utility helpers used internally by the package.
 */

import type { TokenSet } from './types';

// ─── JWT claim extraction ─────────────────────────────────────────────────────

/**
 * Decode a JWT payload without signature verification.
 * Suitable for reading non-sensitive display claims (name, picture, roles).
 * Do NOT rely on this for security decisions — validate tokens server-side.
 */
export function decodeJwtPayload(token: string): Record<string, any> {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return {};
    // React Native does not have atob — use base64 decoding manually
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const padded = base64 + '=='.slice((base64.length + 3) & 3 & 3);
    const decoded = Buffer.from(padded, 'base64').toString('utf8');
    return JSON.parse(decoded);
  } catch {
    return {};
  }
}

/**
 * Extract roles from a decoded JWT payload.
 * Supports both string and string-array role claims.
 * Falls back through: custom claim → "roles" → "role" → [].
 */
export function extractRoles(
  claims: Record<string, any>,
  rolesClaim?: string
): string[] {
  const candidates = rolesClaim
    ? [rolesClaim, 'roles', 'role']
    : ['roles', 'role'];

  for (const key of candidates) {
    const value = getNestedClaim(claims, key);
    if (Array.isArray(value)) return value.map(String);
    if (typeof value === 'string') return [value];
  }
  return [];
}

/**
 * Traverse dot-notation keys: getNestedClaim(obj, 'app_metadata.roles').
 */
function getNestedClaim(obj: Record<string, any>, key: string): any {
  return key.split('.').reduce((acc, part) => {
    return acc && typeof acc === 'object' ? acc[part] : undefined;
  }, obj as any);
}

// ─── Token expiry check ───────────────────────────────────────────────────────

/**
 * Returns true if the access token is expired or expires within `bufferSeconds`.
 */
export function isTokenExpired(
  tokenSet: TokenSet | null,
  bufferSeconds = 30
): boolean {
  if (!tokenSet?.accessTokenExpirationDate) return true;
  const expiry = new Date(tokenSet.accessTokenExpirationDate).getTime();
  return Date.now() + bufferSeconds * 1000 >= expiry;
}

// ─── Token set serialisation ──────────────────────────────────────────────────

export function serializeTokenSet(tokenSet: TokenSet): string {
  return JSON.stringify(tokenSet);
}

export function deserializeTokenSet(raw: string | null): TokenSet | null {
  if (!raw) return null;
  try {
    return JSON.parse(raw) as TokenSet;
  } catch {
    return null;
  }
}

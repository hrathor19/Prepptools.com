// Web Crypto (not Node's `crypto` module) so this works in both the Node
// route handlers and the Edge middleware without a runtime-specific import.
import type { AdminRole } from "./admin-roles";

const ALGO = { name: "HMAC", hash: "SHA-256" };
const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

function getKey(secret: string): Promise<CryptoKey> {
  return crypto.subtle.importKey("raw", new TextEncoder().encode(secret), ALGO, false, ["sign"]);
}

function toHex(buf: ArrayBuffer): string {
  return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, "0")).join("");
}

function timingSafeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

async function sign(secret: string, payload: string) {
  return toHex(await crypto.subtle.sign(ALGO, await getKey(secret), new TextEncoder().encode(payload)));
}

export type TokenClaims = {
  role: AdminRole;
  /** Email of the signed-in person, when known (Google sign-in). */
  sub?: string;
};

const b64urlEncode = (s: string) =>
  btoa(String.fromCharCode(...new TextEncoder().encode(s))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const b64urlDecode = (s: string) => {
  const bin = atob(s.replace(/-/g, "+").replace(/_/g, "/"));
  return new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0)));
};

// Admin sessions are a signed, expiring token rather than a session-store
// lookup, which bounds how long a leaked cookie stays valid.
//   v2: `${expiry}.${role}[:${b64url(email)}].${hmac(expiry.scope)}`
//   v1 (legacy): `${expiry}.${hmac(expiry)}` — always the owner (admin).
export async function createAdminToken(secret: string, claims: TokenClaims = { role: "admin" }): Promise<string> {
  const expiry = Date.now() + SESSION_TTL_MS;
  const scope = claims.sub ? `${claims.role}:${b64urlEncode(claims.sub.toLowerCase())}` : claims.role;
  const payload = `${expiry}.${scope}`;
  return `${payload}.${await sign(secret, payload)}`;
}

/** Returns the token's claims, or null if it is missing, tampered with or expired. */
export async function readAdminToken(token: string | undefined, secret: string): Promise<TokenClaims | null> {
  if (!token) return null;
  const parts = token.split(".");

  if (parts.length === 2) {
    const [expiryStr, sig] = parts;
    const expiry = Number(expiryStr);
    if (!sig || !Number.isFinite(expiry) || Date.now() > expiry) return null;
    return timingSafeEqual(await sign(secret, expiryStr), sig) ? { role: "admin" } : null;
  }

  if (parts.length === 3) {
    const [expiryStr, scope, sig] = parts;
    const expiry = Number(expiryStr);
    if (!sig || !Number.isFinite(expiry) || Date.now() > expiry) return null;
    if (!timingSafeEqual(await sign(secret, `${expiryStr}.${scope}`), sig)) return null;
    const [role, enc] = scope.split(":");
    if (role !== "admin" && role !== "editor") return null;
    let sub: string | undefined;
    try {
      sub = enc ? b64urlDecode(enc) : undefined;
    } catch {
      return null;
    }
    return { role, sub };
  }

  return null;
}

export async function verifyAdminToken(token: string | undefined, secret: string): Promise<boolean> {
  return (await readAdminToken(token, secret)) !== null;
}

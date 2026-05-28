import * as jose from "jose";

// ─── Constants ────────────────────────────────────────────────────
const SESSION_SECRET_RAW = import.meta.env.SESSION_SECRET || "";
const SESSION_ISSUER = "educms";
const SESSION_AUDIENCE = "educms-admin";

// Firebase ID Token verification constants
const FIREBASE_JWKS_URL = "https://www.googleapis.com/service_account/v1/jwk/securetoken@system.gserviceaccount.com";
const FIREBASE_TOKEN_ISSUER_PREFIX = "https://securetoken.google.com/";

// Lazy-loaded JWKS (cached automatically by jose)
let _jwks: ReturnType<typeof jose.createRemoteJWKSet> | null = null;
function getFirebaseJWKS() {
  if (!_jwks) {
    _jwks = jose.createRemoteJWKSet(new URL(FIREBASE_JWKS_URL));
  }
  return _jwks;
}

/**
 * Verifies a Firebase ID Token (RS256, Google JWKS).
 * Works on edge runtimes — uses jose + fetch-based JWKS.
 *
 * @returns Decoded JWT payload (sub = Firebase UID)
 * @throws Error if verification fails
 */
export async function verifyFirebaseIdToken(
  idToken: string
): Promise<jose.JWTPayload & { email?: string; name?: string; picture?: string }> {
  const projectId = import.meta.env.PUBLIC_FIREBASE_PROJECT_ID;
  if (!projectId) throw new Error("PUBLIC_FIREBASE_PROJECT_ID is not set");

  const jwks = getFirebaseJWKS();
  const { payload } = await jose.jwtVerify(idToken, jwks, {
    issuer: `${FIREBASE_TOKEN_ISSUER_PREFIX}${projectId}`,
    audience: projectId,
  });

  if (!payload.sub) throw new Error("Firebase ID token missing 'sub' claim");

  return payload as jose.JWTPayload & { email?: string; name?: string; picture?: string };
}

// Session signing key — encoded once, reused forever.
const SESSION_KEY = new TextEncoder().encode(SESSION_SECRET_RAW);

// Cookie name — consistent across dev/prod to avoid issues with
// wrangler pages dev (which builds in PROD mode but serves via HTTP)
export const SESSION_COOKIE_NAME = "educms_session";

// ─── Types ────────────────────────────────────────────────────────
export interface SessionPayload {
  uid: string;        // Firebase UID
  email: string;
  name: string;
  photoUrl: string | null;
  role: string;
  sv: number;         // session version for revocation
}

// ─── Sign Custom Session JWT ──────────────────────────────────────
/**
 * Creates a signed session JWT (HS256) for cookie storage.
 * Contains user identity + role from Firebase Custom Claims.
 *
 * @returns Signed JWT string
 */
export async function signSessionToken(
  payload: SessionPayload
): Promise<string> {
  return await new jose.SignJWT({
    uid: payload.uid,
    email: payload.email,
    name: payload.name,
    photoUrl: payload.photoUrl,
    role: payload.role,
    sv: payload.sv,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .setJti(crypto.randomUUID())
    .setSubject(payload.email)
    .setIssuer(SESSION_ISSUER)
    .setAudience(SESSION_AUDIENCE)
    .sign(SESSION_KEY);
}

// ─── Verify Custom Session JWT ────────────────────────────────────
/**
 * Verifies a session cookie JWT using the symmetric secret.
 * Asserts issuer and audience.
 * Zero external HTTP calls — purely local crypto.
 *
 * @returns Decoded payload
 * @throws Error if verification fails
 */
export async function verifySessionToken(
  token: string
): Promise<jose.JWTPayload & SessionPayload> {
  const { payload } = await jose.jwtVerify(token, SESSION_KEY, {
    issuer: SESSION_ISSUER,
    audience: SESSION_AUDIENCE,
  });

  return payload as jose.JWTPayload & SessionPayload;
}

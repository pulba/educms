/**
 * Firebase Admin REST API Wrapper (Edge-Compatible)
 *
 * Menggunakan Google Service Account JSON untuk menghasilkan
 * OAuth2 access token, lalu memanggil Firebase Auth REST API.
 * Tidak membutuhkan `firebase-admin` SDK (yang tidak kompatibel Edge/Cloudflare).
 */
import * as jose from "jose";

// ─── Types ────────────────────────────────────────────────────────
interface ServiceAccount {
  type: string;
  project_id: string;
  private_key_id: string;
  private_key: string;
  client_email: string;
  client_id: string;
  auth_uri: string;
  token_uri: string;
}

export interface FirebaseUserRecord {
  localId: string;         // Firebase UID
  email: string;
  displayName?: string;
  photoUrl?: string;
  disabled?: boolean;
  customAttributes?: string; // JSON string of custom claims
  lastLoginAt?: string;      // epoch ms string
  createdAt?: string;        // epoch ms string
  providerUserInfo?: Array<{
    providerId: string;
    federatedId?: string;
    email?: string;
    displayName?: string;
    photoUrl?: string;
  }>;
}

export interface FirebaseCustomClaims {
  role?: "admin" | "editor" | "author" | "viewer" | "operator"; // operator is legacy, mapped to author
  sv?: number; // session version for revocation
}

// ─── Service Account Parsing ──────────────────────────────────────
function getServiceAccount(): ServiceAccount {
  const raw = import.meta.env.FIREBASE_SERVICE_ACCOUNT_JSON;
  if (!raw) throw new Error("FIREBASE_SERVICE_ACCOUNT_JSON is not set");
  try {
    return JSON.parse(raw);
  } catch {
    throw new Error("FIREBASE_SERVICE_ACCOUNT_JSON is not valid JSON");
  }
}

// ─── Access Token Cache ───────────────────────────────────────────
let cachedToken: string | null = null;
let tokenExpiry = 0;

/**
 * Generates a Google OAuth2 access token using JWT assertion
 * from the service account credentials.
 */
async function getAccessToken(): Promise<string> {
  const now = Math.floor(Date.now() / 1000);
  if (cachedToken && now < tokenExpiry - 60) {
    return cachedToken;
  }

  const sa = getServiceAccount();
  const privateKey = await jose.importPKCS8(sa.private_key, "RS256");

  const jwt = await new jose.SignJWT({
    scope: "https://www.googleapis.com/auth/identitytoolkit https://www.googleapis.com/auth/cloud-platform",
  })
    .setProtectedHeader({ alg: "RS256", kid: sa.private_key_id })
    .setIssuer(sa.client_email)
    .setSubject(sa.client_email)
    .setAudience("https://oauth2.googleapis.com/token")
    .setIssuedAt(now)
    .setExpirationTime(now + 3600)
    .sign(privateKey);

  const res = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
      assertion: jwt,
    }),
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`Failed to get access token: ${res.status} ${err}`);
  }

  const data = (await res.json()) as { access_token: string; expires_in: number };
  cachedToken = data.access_token;
  tokenExpiry = now + data.expires_in;
  return cachedToken;
}

// ─── Helper: Project ID ───────────────────────────────────────────
function getProjectId(): string {
  return import.meta.env.PUBLIC_FIREBASE_PROJECT_ID || getServiceAccount().project_id;
}

// ─── List Firebase Users ──────────────────────────────────────────
export async function listFirebaseUsers(maxResults = 1000): Promise<FirebaseUserRecord[]> {
  const token = await getAccessToken();
  const projectId = getProjectId();

  // Use Identity Toolkit v1 downloadAccount (works with standard Firebase Auth)
  const url = `https://identitytoolkit.googleapis.com/v1/projects/${projectId}/accounts:batchGet?maxResults=${maxResults}`;
  const res = await fetch(url, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`listFirebaseUsers failed: ${res.status} ${err}`);
  }

  const data = (await res.json()) as { users?: FirebaseUserRecord[] };
  return data.users || [];
}

// ─── Get Firebase User by UID ─────────────────────────────────────
export async function getFirebaseUser(uid: string): Promise<FirebaseUserRecord | null> {
  const token = await getAccessToken();
  const projectId = getProjectId();

  const url = `https://identitytoolkit.googleapis.com/v1/projects/${projectId}/accounts:lookup`;
  const res = await fetch(url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ localId: [uid] }),
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`getFirebaseUser failed: ${res.status} ${err}`);
  }

  const data = (await res.json()) as { users?: FirebaseUserRecord[] };
  return data.users?.[0] || null;
}

// ─── Get Firebase User by Email ───────────────────────────────────
export async function getFirebaseUserByEmail(email: string): Promise<FirebaseUserRecord | null> {
  const token = await getAccessToken();
  const projectId = getProjectId();

  const url = `https://identitytoolkit.googleapis.com/v1/projects/${projectId}/accounts:lookup`;
  const res = await fetch(url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ email: [email] }),
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`getFirebaseUserByEmail failed: ${res.status} ${err}`);
  }

  const data = (await res.json()) as { users?: FirebaseUserRecord[] };
  return data.users?.[0] || null;
}

// ─── Set Custom Claims ────────────────────────────────────────────
export async function setCustomClaims(uid: string, claims: FirebaseCustomClaims): Promise<void> {
  const token = await getAccessToken();
  const projectId = getProjectId();

  const url = `https://identitytoolkit.googleapis.com/v1/projects/${projectId}/accounts:update`;
  const res = await fetch(url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      localId: uid,
      customAttributes: JSON.stringify(claims),
    }),
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`setCustomClaims failed: ${res.status} ${err}`);
  }
}

// ─── Get Custom Claims ────────────────────────────────────────────
export function parseCustomClaims(user: FirebaseUserRecord): FirebaseCustomClaims {
  if (!user.customAttributes) return {};
  try {
    return JSON.parse(user.customAttributes);
  } catch {
    return {};
  }
}

// ─── Disable / Enable User ───────────────────────────────────────
export async function disableFirebaseUser(uid: string): Promise<void> {
  const token = await getAccessToken();
  const projectId = getProjectId();

  const url = `https://identitytoolkit.googleapis.com/v1/projects/${projectId}/accounts:update`;
  const res = await fetch(url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ localId: uid, disableUser: true }),
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`disableFirebaseUser failed: ${res.status} ${err}`);
  }
}

export async function enableFirebaseUser(uid: string): Promise<void> {
  const token = await getAccessToken();
  const projectId = getProjectId();

  const url = `https://identitytoolkit.googleapis.com/v1/projects/${projectId}/accounts:update`;
  const res = await fetch(url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ localId: uid, disableUser: false }),
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`enableFirebaseUser failed: ${res.status} ${err}`);
  }
}

// ─── Revoke Refresh Tokens ────────────────────────────────────────
export async function revokeRefreshTokens(uid: string): Promise<void> {
  const token = await getAccessToken();
  const projectId = getProjectId();

  const url = `https://identitytoolkit.googleapis.com/v1/projects/${projectId}/accounts:update`;
  const res = await fetch(url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      localId: uid,
      validSince: Math.floor(Date.now() / 1000).toString(),
    }),
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`revokeRefreshTokens failed: ${res.status} ${err}`);
  }
}

// ─── Create Firebase User ─────────────────────────────────────────
export async function createFirebaseUser(email: string, displayName?: string): Promise<FirebaseUserRecord> {
  const apiKey = import.meta.env.PUBLIC_FIREBASE_API_KEY;

  // Use Admin API to create user
  const token = await getAccessToken();
  const projectId = getProjectId();

  const url = `https://identitytoolkit.googleapis.com/v1/projects/${projectId}/accounts`;
  const res = await fetch(url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      email,
      displayName: displayName || undefined,
      emailVerified: false,
      disabled: false,
    }),
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`createFirebaseUser failed: ${res.status} ${err}`);
  }

  const data = (await res.json()) as { localId: string };

  // Fetch the full user record
  const user = await getFirebaseUser(data.localId);
  if (!user) throw new Error("Created user not found");
  return user;
}

// ─── Sign In with Google ID Token (Firebase REST API) ─────────────
/**
 * Exchange a Google OAuth2 ID Token for Firebase user data.
 * This creates/links the Google account in Firebase Auth.
 */
export async function signInWithGoogleIdToken(googleIdToken: string): Promise<{
  localId: string;
  email: string;
  displayName: string;
  photoUrl: string;
  idToken: string;
  refreshToken: string;
  isNewUser: boolean;
}> {
  const apiKey = import.meta.env.PUBLIC_FIREBASE_API_KEY;
  if (!apiKey) throw new Error("PUBLIC_FIREBASE_API_KEY is not set");

  const url = `https://identitytoolkit.googleapis.com/v1/accounts:signInWithIdp?key=${apiKey}`;
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      postBody: `id_token=${googleIdToken}&providerId=google.com`,
      requestUri: "http://localhost",
      returnIdpCredential: true,
      returnSecureToken: true,
    }),
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`signInWithGoogleIdToken failed: ${res.status} ${err}`);
  }

  const data = await res.json();
  return {
    localId: data.localId,
    email: data.email,
    displayName: data.displayName || "",
    photoUrl: data.photoUrl || "",
    idToken: data.idToken,
    refreshToken: data.refreshToken,
    isNewUser: data.isNewUser === true,
  };
}

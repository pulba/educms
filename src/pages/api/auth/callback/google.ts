import type { APIRoute } from "astro";
import { signSessionToken, SESSION_COOKIE_NAME } from "@/lib/auth-server";
import {
  signInWithGoogleIdToken,
  getFirebaseUser,
  setCustomClaims,
  parseCustomClaims,
  type FirebaseCustomClaims,
} from "@/lib/firebase-admin";
import { normalizeRole } from "@/lib/rbac";
import { db } from "@/db";
import { users } from "@/db/schema";
import { eq, and, ne } from "drizzle-orm";

// Session cookie duration: 7 days (in seconds for cookie maxAge)
const SESSION_EXPIRY_SEC = 60 * 60 * 24 * 7;

/**
 * GET /api/auth/callback/google
 *
 * Handles the OAuth2 callback from Google:
 * 1. Validates CSRF state
 * 2. Exchanges authorization code for Google tokens
 * 3. Signs into Firebase with Google ID Token
 * 4. Reads/sets Custom Claims (role)
 * 5. Syncs user to local database
 * 6. Creates local session JWT cookie
 * 7. Redirects to /admin
 */
export const GET: APIRoute = async ({ url, cookies, redirect }) => {
  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");
  const error = url.searchParams.get("error");

  // ─── Handle Google errors ───────────────────────────────────
  if (error) {
    console.error("Google OAuth error:", error);
    return redirect("/admin/login?error=google_denied");
  }

  if (!code || !state) {
    return redirect("/admin/login?error=missing_params");
  }

  // ─── CSRF State Validation ──────────────────────────────────
  const savedState = cookies.get("oauth_state")?.value;
  cookies.delete("oauth_state", { path: "/" });

  if (!savedState || savedState !== state) {
    console.error("OAuth state mismatch");
    return redirect("/admin/login?error=csrf_failed");
  }

  try {
    // ─── Step 1: Exchange code for tokens ────────────────────
    const redirectUri = `${url.origin}/api/auth/callback/google`;
    const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id: import.meta.env.GOOGLE_CLIENT_ID,
        client_secret: import.meta.env.GOOGLE_CLIENT_SECRET,
        redirect_uri: redirectUri,
        grant_type: "authorization_code",
      }),
    });

    if (!tokenRes.ok) {
      const err = await tokenRes.text();
      console.error("Token exchange failed:", err);
      return redirect("/admin/login?error=token_exchange");
    }

    const tokenData = (await tokenRes.json()) as {
      id_token: string;
      access_token: string;
      refresh_token?: string;
    };

    if (!tokenData.id_token) {
      return redirect("/admin/login?error=no_id_token");
    }

    // ─── Step 2: Sign into Firebase with Google ID Token ─────
    const firebaseResult = await signInWithGoogleIdToken(tokenData.id_token);
    const { localId: uid, email, displayName, photoUrl } = firebaseResult;

    if (!email) {
      return redirect("/admin/login?error=no_email");
    }

    // ─── Step 3: Fetch Firebase user to check status & claims
    const fbUser = await getFirebaseUser(uid);
    if (!fbUser) {
      return redirect("/admin/login?error=user_not_found");
    }

    // Check if user is disabled
    if (fbUser.disabled) {
      return redirect("/admin/login?error=account_disabled");
    }

    // ─── Step 4: Read/Set Custom Claims (role) ──────────────
    let claims = parseCustomClaims(fbUser);
    const ownerEmail = (import.meta.env.OWNER_ADMIN_EMAIL || "").toLowerCase();
    const isOwnerEmail = email.toLowerCase() === ownerEmail;

    if (!claims.role) {
      // No role assigned yet — determine what to do
      if (isOwnerEmail) {
        // Owner bootstrap: grant admin role directly
        claims = { role: "admin", sv: 1 };
        await setCustomClaims(uid, claims);
      } else {
        // Not the owner and no role assigned — reject
        return redirect("/admin/login?error=not_registered");
      }
    }

    // ─── Step 5: Sync user to local database ────────────────
    const now = new Date().toISOString();
    const userRole = normalizeRole(claims.role);

    let existingUser = await db.query.users.findFirst({
      where: eq(users.email, email),
    });

    if (!existingUser) {
      // User authenticated via Firebase but not in local DB yet
      // Insert them so they appear in the Users management page
      await db.insert(users).values({
        id: uid,
        uid,
        email,
        displayName: displayName || null,
        photoUrl: photoUrl || null,
        role: userRole,
        isActive: true,
        sessionVersion: claims.sv ?? 1,
        lastLogin: now,
        createdAt: now,
      });
    } else {
      // User exists in DB — hydrate UID if needed and update metadata
      if (!existingUser.uid) {
        // Pre-registered account's first login: check UID collision
        const uidCollision = await db.query.users.findFirst({
          where: and(
            eq(users.uid!, uid),
            ne(users.id, existingUser.id)
          ),
        });

        if (!uidCollision) {
          await db
            .update(users)
            .set({ uid, displayName, photoUrl, lastLogin: now })
            .where(eq(users.id, existingUser.id));
        }
      } else {
        // Returning user — update metadata
        await db
          .update(users)
          .set({ displayName, photoUrl, lastLogin: now })
          .where(eq(users.id, existingUser.id));
      }
    }

    // ─── Step 6: Create session JWT ─────────────────────────
    const sessionToken = await signSessionToken({
      uid,
      email,
      name: displayName || email.split("@")[0],
      photoUrl: photoUrl || null,
      role: userRole,
      sv: claims.sv ?? 1,
    });

    // ─── Step 7: Set session cookie ─────────────────────────
    cookies.set(SESSION_COOKIE_NAME, sessionToken, {
      path: "/",
      httpOnly: true,
      secure: url.protocol === "https:",
      sameSite: "lax",
      maxAge: SESSION_EXPIRY_SEC,
    });

    return redirect("/admin");
  } catch (error) {
    console.error("OAuth callback error:", error);
    return redirect("/admin/login?error=server_error");
  }
};

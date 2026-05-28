import type { APIRoute } from "astro";

/**
 * GET /api/auth/google
 *
 * Redirects the user to Google OAuth2 consent screen.
 * Sets a CSRF state cookie for validation in callback.
 */
export const GET: APIRoute = async ({ cookies, redirect, url }) => {
  const clientId = import.meta.env.GOOGLE_CLIENT_ID;
  if (!clientId) {
    return new Response(
      JSON.stringify({ error: "GOOGLE_CLIENT_ID is not configured" }),
      { status: 500, headers: { "Content-Type": "application/json" } }
    );
  }

  // Determine redirect URI based on current origin
  const redirectUri = `${url.origin}/api/auth/callback/google`;

  // Generate CSRF state token
  const state = crypto.randomUUID();
  cookies.set("oauth_state", state, {
    path: "/",
    httpOnly: true,
    secure: url.protocol === "https:",
    sameSite: "lax", // Must be lax for OAuth redirect to work
    maxAge: 600, // 10 minutes
  });

  // Build Google OAuth2 URL
  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri,
    response_type: "code",
    scope: "openid email profile",
    prompt: "select_account",
    state,
    access_type: "offline",
  });

  const googleAuthUrl = `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`;
  return redirect(googleAuthUrl, 302);
};

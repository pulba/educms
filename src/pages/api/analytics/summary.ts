import type { APIRoute } from "astro";

// Type definitions for our processed data
export interface GAStatsSummary {
  today: { visitors: number; views: number; sessions: number };
  last7Days: { visitors: number; views: number; sessions: number };
  last30Days: { visitors: number; views: number; sessions: number };
  chartData: Array<{ date: string; visitors: number; views: number; sessions: number }>;
}

/**
 * Generate a signed JWT (Google OAuth2) using only Web Crypto API.
 * Compatible with Cloudflare Workers, Deno, and all edge runtimes.
 */
async function createServiceAccountJWT(
  clientEmail: string,
  privateKeyPem: string,
  scopes: string[]
): Promise<string> {
  const now = Math.floor(Date.now() / 1000);
  const header = { alg: "RS256", typ: "JWT" };
  const payload = {
    iss: clientEmail,
    scope: scopes.join(" "),
    aud: "https://oauth2.googleapis.com/token",
    iat: now,
    exp: now + 3600,
  };

  const encode = (obj: object) =>
    btoa(JSON.stringify(obj))
      .replace(/\+/g, "-")
      .replace(/\//g, "_")
      .replace(/=+$/, "");

  const headerB64 = encode(header);
  const payloadB64 = encode(payload);
  const unsignedToken = `${headerB64}.${payloadB64}`;

  // Import the RSA private key using Web Crypto API
  const pemBody = privateKeyPem
    .replace(/-----BEGIN PRIVATE KEY-----/, "")
    .replace(/-----END PRIVATE KEY-----/, "")
    .replace(/\s/g, "");

  const binaryKey = Uint8Array.from(atob(pemBody), (c) => c.charCodeAt(0));

  const cryptoKey = await crypto.subtle.importKey(
    "pkcs8",
    binaryKey,
    { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" },
    false,
    ["sign"]
  );

  const signature = await crypto.subtle.sign(
    "RSASSA-PKCS1-v1_5",
    cryptoKey,
    new TextEncoder().encode(unsignedToken)
  );

  const signatureB64 = btoa(String.fromCharCode(...new Uint8Array(signature)))
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");

  return `${unsignedToken}.${signatureB64}`;
}

/**
 * Exchange a signed JWT for a Google OAuth2 access token.
 */
async function getAccessToken(
  clientEmail: string,
  privateKey: string
): Promise<string> {
  const jwt = await createServiceAccountJWT(clientEmail, privateKey, [
    "https://www.googleapis.com/auth/analytics.readonly",
  ]);

  const res = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
      assertion: jwt,
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`OAuth token exchange failed: ${res.status} - ${errText}`);
  }

  const data = await res.json() as { access_token: string };
  return data.access_token;
}

/**
 * Call Google Analytics Data API v1beta via REST (no gRPC, no Node.js deps).
 */
async function runGAReport(
  propertyId: string,
  accessToken: string
): Promise<any> {
  const res = await fetch(
    `https://analyticsdata.googleapis.com/v1beta/properties/${propertyId}:runReport`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        dateRanges: [{ startDate: "30daysAgo", endDate: "today" }],
        dimensions: [{ name: "date" }],
        metrics: [
          { name: "activeUsers" },
          { name: "screenPageViews" },
          { name: "sessions" },
        ],
        orderBys: [{ dimension: { dimensionName: "date" }, desc: false }],
      }),
    }
  );

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`GA Data API error: ${res.status} - ${errText}`);
  }

  return res.json();
}

export const GET: APIRoute = async () => {
  try {
    const propertyId = import.meta.env.GA_PROPERTY_ID;
    const saJsonRaw = import.meta.env.FIREBASE_SERVICE_ACCOUNT_JSON;

    // Check configuration
    if (!propertyId || !saJsonRaw) {
      return new Response(
        JSON.stringify({ error: "Missing GA_PROPERTY_ID or FIREBASE_SERVICE_ACCOUNT_JSON" }),
        { status: 400, headers: { "Content-Type": "application/json", "Cache-Control": "private, max-age=60" } }
      );
    }

    // Safely parse Service Account JSON
    let credentials: { client_email: string; private_key: string; project_id: string };
    try {
      const cleanJson = saJsonRaw.replace(/\\n/g, "\n");
      credentials = JSON.parse(cleanJson);
    } catch {
      return new Response(
        JSON.stringify({ error: "Invalid Service Account JSON format" }),
        { status: 500, headers: { "Content-Type": "application/json" } }
      );
    }

    // Get OAuth2 access token using Web Crypto (edge-compatible)
    const accessToken = await getAccessToken(
      credentials.client_email,
      credentials.private_key
    );

    // Call Google Analytics Data API via REST
    const response = await runGAReport(propertyId, accessToken);

    // Build summary
    const summary: GAStatsSummary = {
      today: { visitors: 0, views: 0, sessions: 0 },
      last7Days: { visitors: 0, views: 0, sessions: 0 },
      last30Days: { visitors: 0, views: 0, sessions: 0 },
      chartData: [],
    };

    if (!response.rows) {
      return new Response(JSON.stringify(summary), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    }

    const now = new Date();
    now.setHours(0, 0, 0, 0);

    // Initialize chart map for the last 7 days (zero-fill)
    const chartDataMap = new Map<
      string,
      { date: string; visitors: number; views: number; sessions: number }
    >();
    for (let i = 6; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(d.getDate() - i);
      const yyyymmdd = d.toISOString().split("T")[0].replace(/-/g, "");
      const displayDate = d.toLocaleDateString("id-ID", {
        day: "numeric",
        month: "short",
      });
      chartDataMap.set(yyyymmdd, {
        date: displayDate,
        visitors: 0,
        views: 0,
        sessions: 0,
      });
    }

    const todayStr = now.toISOString().split("T")[0].replace(/-/g, "");

    for (const row of response.rows) {
      const dateStr = row.dimensionValues?.[0]?.value || "";
      const visitors = Number(row.metricValues?.[0]?.value || 0);
      const views = Number(row.metricValues?.[1]?.value || 0);
      const sessions = Number(row.metricValues?.[2]?.value || 0);

      // Parse YYYYMMDD
      const year = parseInt(dateStr.substring(0, 4), 10);
      const month = parseInt(dateStr.substring(4, 6), 10) - 1;
      const day = parseInt(dateStr.substring(6, 8), 10);
      const rowDate = new Date(year, month, day);

      const diffDays = Math.floor(
        Math.abs(now.getTime() - rowDate.getTime()) / (1000 * 60 * 60 * 24)
      );

      // 30 Days
      if (diffDays <= 30) {
        summary.last30Days.visitors += visitors;
        summary.last30Days.views += views;
        summary.last30Days.sessions += sessions;
      }
      // 7 Days
      if (diffDays <= 7) {
        summary.last7Days.visitors += visitors;
        summary.last7Days.views += views;
        summary.last7Days.sessions += sessions;
      }
      // Today
      if (dateStr === todayStr) {
        summary.today.visitors += visitors;
        summary.today.views += views;
        summary.today.sessions += sessions;
      }
      // Chart
      if (chartDataMap.has(dateStr)) {
        const item = chartDataMap.get(dateStr)!;
        item.visitors += visitors;
        item.views += views;
        item.sessions += sessions;
      }
    }

    summary.chartData = Array.from(chartDataMap.values());

    return new Response(JSON.stringify(summary), {
      status: 200,
      headers: {
        "Content-Type": "application/json",
        "Cache-Control": "private, max-age=300, stale-while-revalidate=600",
      },
    });
  } catch (error: any) {
    console.error("Google Analytics API Error:", error);
    return new Response(
      JSON.stringify({ error: error.message || "Failed to fetch analytics data" }),
      { status: 500, headers: { "Content-Type": "application/json", "Cache-Control": "private, max-age=30" } }
    );
  }
};

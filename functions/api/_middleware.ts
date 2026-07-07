/**
 * Cloudflare Pages Functions Middleware
 * ─────────────────────────────────────
 * Runs before every /api/* request.
 *
 * Responsibilities:
 *  1. Read the authenticated user email from Cloudflare Access (CF-Access-JWT-Assertion header)
 *  2. Verify the JWT signature against Cloudflare Access's public keys (when
 *     CF_ACCESS_TEAM_DOMAIN is configured — strongly recommended in production)
 *  3. Fall back to DEV_AUTH_EMAIL in local development (NEVER trusted in production)
 *  4. Reject unauthenticated requests with 401
 *  5. Attach the verified email to ctx.data so every function can use it
 *  6. Add security headers to all API responses
 *
 * Security notes:
 *  - The CF-Access-JWT-Assertion header is set by Cloudflare's edge — clients cannot
 *    forge it as long as Cloudflare Access is correctly configured for the domain.
 *  - With CF_ACCESS_TEAM_DOMAIN set, we additionally verify the RS256 signature,
 *    expiry, issuer, and (if CF_ACCESS_AUD is set) audience — defense in depth in
 *    case a route ever bypasses Access.
 *  - DEV_AUTH_EMAIL is only used when the header is absent — safe locally, blocked in
 *    prod because Cloudflare Access always injects the header on the live domain.
 *
 * Required env vars for full verification (Cloudflare Pages → Settings → Env vars):
 *  - CF_ACCESS_TEAM_DOMAIN  e.g. "yourteam" (from yourteam.cloudflareaccess.com)
 *  - CF_ACCESS_AUD          the Access application's Audience (AUD) tag — optional
 *                           but recommended; found in Zero Trust → Access → Applications
 */

interface Env {
  NOTION_TOKEN: string;
  NOTION_CLIENTS_DB_ID: string;
  NOTION_PROJECTS_DB_ID: string;
  NOTION_TASKS_DB_ID: string;
  NOTION_REPORTS_DB_ID: string;
  NOTION_MEETINGS_DB_ID: string;
  NOTION_LINKS_DB_ID: string;
  NOTION_INVOICES_DB_ID: string;
  NOTION_CLIENT_REQUESTS_DB_ID: string;
  DEV_AUTH_EMAIL?: string;
  CF_ACCESS_TEAM_DOMAIN?: string;
  CF_ACCESS_AUD?: string;
}

// ─── JWT verification against Cloudflare Access public keys ───────────────────

interface Jwk {
  kid: string;
  kty: string;
  alg: string;
  n: string;
  e: string;
}

// Keys are cached per isolate; Cloudflare rotates them infrequently.
let cachedKeys: { fetchedAt: number; keys: Jwk[] } | null = null;
const KEY_CACHE_TTL_MS = 6 * 60 * 60 * 1000; // 6 hours

async function getAccessPublicKeys(teamDomain: string): Promise<Jwk[]> {
  if (cachedKeys && Date.now() - cachedKeys.fetchedAt < KEY_CACHE_TTL_MS) {
    return cachedKeys.keys;
  }
  const host = teamDomain.includes(".") ? teamDomain : `${teamDomain}.cloudflareaccess.com`;
  const res = await fetch(`https://${host}/cdn-cgi/access/certs`);
  if (!res.ok) throw new Error(`Failed to fetch Access certs: ${res.status}`);
  const data = (await res.json()) as { keys: Jwk[] };
  cachedKeys = { fetchedAt: Date.now(), keys: data.keys ?? [] };
  return cachedKeys.keys;
}

function b64urlToUint8(b64url: string): Uint8Array<ArrayBuffer> {
  const b64 = b64url.replace(/-/g, "+").replace(/_/g, "/");
  const bin = atob(b64);
  const bytes = new Uint8Array(new ArrayBuffer(bin.length));
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return bytes;
}

function decodeJwtPart(part: string): any {
  return JSON.parse(new TextDecoder().decode(b64urlToUint8(part)));
}

/**
 * Verifies the JWT's RS256 signature, expiry, issuer, and audience.
 * Returns the verified email claim, or null if any check fails.
 */
async function verifyAccessJwt(
  jwt: string,
  teamDomain: string,
  expectedAud?: string
): Promise<string | null> {
  try {
    const [headerB64, payloadB64, sigB64] = jwt.split(".");
    if (!headerB64 || !payloadB64 || !sigB64) return null;

    const header = decodeJwtPart(headerB64);
    const payload = decodeJwtPart(payloadB64);

    if (header.alg !== "RS256") return null;

    const now = Math.floor(Date.now() / 1000);
    if (typeof payload.exp !== "number" || payload.exp < now) return null;
    if (typeof payload.nbf === "number" && payload.nbf > now + 60) return null;

    const host = teamDomain.includes(".") ? teamDomain : `${teamDomain}.cloudflareaccess.com`;
    if (payload.iss !== `https://${host}`) return null;

    if (expectedAud) {
      const aud: string[] = Array.isArray(payload.aud) ? payload.aud : [payload.aud];
      if (!aud.includes(expectedAud)) return null;
    }

    const keys = await getAccessPublicKeys(teamDomain);
    const jwk = keys.find((k) => k.kid === header.kid);
    if (!jwk) return null;

    const key = await crypto.subtle.importKey(
      "jwk",
      jwk,
      { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" },
      false,
      ["verify"]
    );

    const valid = await crypto.subtle.verify(
      "RSASSA-PKCS1-v1_5",
      key,
      b64urlToUint8(sigB64),
      new TextEncoder().encode(`${headerB64}.${payloadB64}`)
    );
    if (!valid) return null;

    return typeof payload.email === "string" ? payload.email : null;
  } catch {
    return null;
  }
}

// ─── Middleware ────────────────────────────────────────────────────────────────

export const onRequest: PagesFunction<Env> = async (ctx) => {
  const jwtHeader = ctx.request.headers.get("CF-Access-JWT-Assertion");

  let email: string | null = null;

  if (jwtHeader) {
    if (ctx.env.CF_ACCESS_TEAM_DOMAIN) {
      // Full verification: signature, expiry, issuer, audience.
      email = await verifyAccessJwt(
        jwtHeader,
        ctx.env.CF_ACCESS_TEAM_DOMAIN,
        ctx.env.CF_ACCESS_AUD
      );
    } else {
      // Decode-only fallback (v1 behavior). The header itself is still injected
      // by Cloudflare's edge and cannot be forged by clients when Access is
      // active on the domain. Set CF_ACCESS_TEAM_DOMAIN to enable verification.
      try {
        const payload = decodeJwtPart(jwtHeader.split(".")[1]);
        email = typeof payload.email === "string" ? payload.email : null;
      } catch {
        email = null;
      }
    }
  } else if (ctx.env.DEV_AUTH_EMAIL) {
    // Local development fallback — only works when header is absent (i.e., not in production)
    email = ctx.env.DEV_AUTH_EMAIL;
  }

  if (!email) {
    return withSecurityHeaders(
      new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { "Content-Type": "application/json" },
      })
    );
  }

  // Attach verified email to request context
  ctx.data.email = email;

  const res = await ctx.next();
  return withSecurityHeaders(res);
};

function withSecurityHeaders(res: Response): Response {
  const headers = new Headers(res.headers);
  headers.set("Cache-Control", "no-store");
  headers.set("X-Content-Type-Options", "nosniff");
  headers.set("Referrer-Policy", "same-origin");
  return new Response(res.body, { status: res.status, headers });
}

import { createClerkClient, verifyToken } from "@clerk/backend";
import { createHmac, scryptSync, timingSafeEqual, createHash } from "node:crypto";

const COOKIE_NAME = "portfolio_admin_session";
const SESSION_TTL_SEC = 60 * 60 * 24 * 7;
const LOCAL_DEV_PASSWORD = "admin1234";
const LOCAL_DEV_SECRET = "local-dev-session-secret-change-in-prod";

const userEmailCache = new Map();
let _clerk = null;

export function getAllowedAdminEmail() {
  return (process.env.ADMIN_EMAIL || "sanjaykanna75@gmail.com").trim().toLowerCase();
}

export function getClerkPublishableKey() {
  return (
    process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY ||
    process.env.CLERK_PUBLISHABLE_KEY ||
    ""
  ).trim();
}

export function isClerkConfigured() {
  return Boolean(process.env.CLERK_SECRET_KEY && getClerkPublishableKey());
}

export function getAuthMode() {
  if (isClerkConfigured()) return "clerk";
  if (process.env.VERCEL === "1") return "unconfigured";
  return "local-dev";
}

function getClerkClient() {
  if (!_clerk) {
    _clerk = createClerkClient({ secretKey: process.env.CLERK_SECRET_KEY });
  }
  return _clerk;
}

async function getClerkUserEmails(userId) {
  const cached = userEmailCache.get(userId);
  if (cached && cached.exp > Date.now()) {
    return cached.emails;
  }
  const user = await getClerkClient().users.getUser(userId);
  const emails = (user.emailAddresses || [])
    .filter((e) => !e.verification || e.verification.status === "verified")
    .map((e) => e.emailAddress.trim().toLowerCase());
  userEmailCache.set(userId, { emails, exp: Date.now() + 60_000 });
  return emails;
}

function sha256Buf(text) {
  return createHash("sha256").update(text).digest();
}

export function verifyLocalPassword(candidate) {
  if (process.env.VERCEL === "1" || typeof candidate !== "string" || !candidate) {
    return false;
  }
  const hashEnv = process.env.ADMIN_PASSWORD_HASH;
  if (hashEnv && hashEnv.includes(":")) {
    const [salt, hex] = hashEnv.split(":");
    if (!salt || !hex) return false;
    const expected = Buffer.from(hex, "hex");
    const derived = scryptSync(candidate, salt, expected.length);
    return expected.length === derived.length && timingSafeEqual(expected, derived);
  }
  const plain = process.env.ADMIN_PASSWORD || LOCAL_DEV_PASSWORD;
  return timingSafeEqual(sha256Buf(candidate), sha256Buf(plain));
}

export function createLocalSessionToken() {
  const secret = process.env.SESSION_SECRET || LOCAL_DEV_SECRET;
  const payload = Buffer.from(
    JSON.stringify({
      role: "admin",
      email: getAllowedAdminEmail(),
      exp: Math.floor(Date.now() / 1000) + SESSION_TTL_SEC,
    })
  ).toString("base64url");
  const sig = createHmac("sha256", secret).update(payload).digest("base64url");
  return `${payload}.${sig}`;
}

export function verifyLocalSessionToken(token) {
  if (process.env.VERCEL === "1" || typeof token !== "string" || !token.includes(".")) {
    return null;
  }
  const [payload, sig] = token.split(".");
  if (!payload || !sig) return null;
  const secret = process.env.SESSION_SECRET || LOCAL_DEV_SECRET;
  const expected = createHmac("sha256", secret).update(payload).digest("base64url");
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expected);
  if (sigBuf.length !== expBuf.length || !timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }
  try {
    const data = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
    if (data.role !== "admin" || Number(data.exp) <= Math.floor(Date.now() / 1000)) {
      return null;
    }
    return data.email || getAllowedAdminEmail();
  } catch {
    return null;
  }
}

export function buildLocalSessionCookieHeader(token, maxAge = SESSION_TTL_SEC) {
  return `${COOKIE_NAME}=${encodeURIComponent(token)}; HttpOnly; Path=/; SameSite=Lax; Max-Age=${maxAge}`;
}

function parseCookies(cookieHeader) {
  const out = {};
  if (!cookieHeader) return out;
  for (const part of cookieHeader.split(";")) {
    const idx = part.indexOf("=");
    if (idx === -1) continue;
    out[part.slice(0, idx).trim()] = decodeURIComponent(part.slice(idx + 1).trim());
  }
  return out;
}

export async function authenticateRequest(request) {
  const mode = getAuthMode();

  if (mode === "clerk") {
    const authHeader = request.headers.get("authorization") || "";
    const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7).trim() : "";
    if (!token) {
      return { ok: false, status: 401, error: "Sign in with Clerk required" };
    }
    let payload;
    try {
      payload = await verifyToken(token, { secretKey: process.env.CLERK_SECRET_KEY });
    } catch {
      return { ok: false, status: 401, error: "Invalid or expired Clerk session" };
    }
    const allowedEmail = getAllowedAdminEmail();
    const emails = await getClerkUserEmails(payload.sub);
    if (!emails.includes(allowedEmail)) {
      return {
        ok: false,
        status: 403,
        error: `Access restricted to ${allowedEmail}`,
      };
    }
    return { ok: true, email: allowedEmail, mode };
  }

  if (mode === "local-dev") {
    const cookies = parseCookies(request.headers.get("cookie"));
    const email = verifyLocalSessionToken(cookies[COOKIE_NAME]);
    if (!email) {
      return { ok: false, status: 401, error: "Unauthorized" };
    }
    return { ok: true, email, mode };
  }

  return {
    ok: false,
    status: 503,
    error: "Clerk authentication is not configured (CLERK_SECRET_KEY / NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY missing).",
  };
}

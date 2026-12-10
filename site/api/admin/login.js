import {
  buildLocalSessionCookieHeader,
  createLocalSessionToken,
  getAuthMode,
  verifyLocalPassword,
} from "../_lib/auth.js";
import { emitMetric, jsonResponse } from "../_lib/http.js";

export async function POST(request) {
  if (getAuthMode() !== "local-dev") {
    return jsonResponse(
      { error: "Use Clerk sign-in on this deployment." },
      400,
      { "Cache-Control": "no-store" }
    );
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return jsonResponse({ error: "Invalid JSON body" }, 400, {
      "Cache-Control": "no-store",
    });
  }

  const password = typeof body?.password === "string" ? body.password : "";
  if (!verifyLocalPassword(password)) {
    emitMetric("portfolio.admin.login", 1, { outcome: "invalid" });
    return jsonResponse({ error: "Incorrect admin passcode" }, 401, {
      "Cache-Control": "no-store",
    });
  }

  emitMetric("portfolio.admin.login", 1, { outcome: "success" });
  return jsonResponse(
    { ok: true },
    200,
    {
      "Set-Cookie": buildLocalSessionCookieHeader(createLocalSessionToken()),
      "Cache-Control": "no-store",
    }
  );
}

import { metric } from "@vercel/functions";
import { authenticateRequest } from "./auth.js";

export function jsonResponse(data, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      ...extraHeaders,
    },
  });
}

export async function requireAdmin(request) {
  const auth = await authenticateRequest(request);
  if (!auth.ok) {
    return {
      ok: false,
      response: jsonResponse({ error: auth.error }, auth.status, {
        "Cache-Control": "no-store",
      }),
    };
  }
  return { ok: true, email: auth.email, mode: auth.mode };
}

export function emitMetric(name, value, tags) {
  try {
    metric(name, value, tags);
  } catch {
    // No-op outside Vercel Functions runtime
  }
}

import { buildLocalSessionCookieHeader } from "../_lib/auth.js";
import { jsonResponse } from "../_lib/http.js";

export async function POST() {
  return jsonResponse(
    { ok: true },
    200,
    {
      "Set-Cookie": buildLocalSessionCookieHeader("", 0),
      "Cache-Control": "no-store",
    }
  );
}

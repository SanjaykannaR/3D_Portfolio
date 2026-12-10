import { listRevisions, restoreRevision } from "../_lib/storage.js";
import { emitMetric, jsonResponse, requireAdmin } from "../_lib/http.js";

export async function GET(request) {
  const auth = await requireAdmin(request);
  if (!auth.ok) return auth.response;

  try {
    const revisions = await listRevisions(20);
    return jsonResponse({ revisions }, 200, { "Cache-Control": "no-store" });
  } catch (err) {
    console.error("GET /api/admin/revisions failed:", err);
    return jsonResponse({ error: "Failed to load revisions" }, 500, {
      "Cache-Control": "no-store",
    });
  }
}

export async function POST(request) {
  const auth = await requireAdmin(request);
  if (!auth.ok) return auth.response;

  try {
    const body = await request.json();
    const result = await restoreRevision(body?.id, auth.email);
    const revisions = await listRevisions(15);
    emitMetric("portfolio.content.rollback", 1, { outcome: "success" });
    return jsonResponse(
      { ok: true, content: result.content, revisions, storageMode: result.mode },
      200,
      { "Cache-Control": "no-store" }
    );
  } catch (err) {
    console.error("POST /api/admin/revisions failed:", err);
    emitMetric("portfolio.content.rollback", 1, { outcome: "error" });
    return jsonResponse({ error: err?.message || "Failed to restore revision" }, 400, {
      "Cache-Control": "no-store",
    });
  }
}

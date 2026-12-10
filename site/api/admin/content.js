import {
  getStorageMode,
  listRevisions,
  readContent,
  resetContent,
  writeContent,
} from "../_lib/storage.js";
import { emitMetric, jsonResponse, requireAdmin } from "../_lib/http.js";

export async function GET(request) {
  const auth = await requireAdmin(request);
  if (!auth.ok) return auth.response;

  try {
    const [content, revisions] = await Promise.all([readContent(), listRevisions(15)]);
    return jsonResponse(
      { content, revisions, storageMode: getStorageMode() },
      200,
      { "Cache-Control": "no-store" }
    );
  } catch (err) {
    console.error("GET /api/admin/content failed:", err);
    return jsonResponse({ error: "Failed to read admin content" }, 500, {
      "Cache-Control": "no-store",
    });
  }
}

export async function PUT(request) {
  const auth = await requireAdmin(request);
  if (!auth.ok) return auth.response;

  const startedAt = performance.now();
  try {
    let payload;
    try {
      payload = await request.json();
    } catch {
      return jsonResponse({ error: "Invalid JSON payload" }, 400, {
        "Cache-Control": "no-store",
      });
    }

    const summary =
      typeof payload?._summary === "string" && payload._summary.trim()
        ? payload._summary.trim().slice(0, 120)
        : "Admin edit";
    const result = await writeContent(payload, { summary, actor: auth.email });
    const revisions = await listRevisions(15);
    emitMetric("portfolio.content.write", 1, { outcome: "success" });
    return jsonResponse(
      { ok: true, content: result.content, revisions, storageMode: result.mode },
      200,
      { "Cache-Control": "no-store" }
    );
  } catch (err) {
    console.error("PUT /api/admin/content failed:", err);
    emitMetric("portfolio.content.write", 1, { outcome: "error" });
    return jsonResponse({ error: err?.message || "Failed to save content" }, 400, {
      "Cache-Control": "no-store",
    });
  } finally {
    emitMetric("portfolio.content.write_duration_ms", performance.now() - startedAt);
  }
}

export async function DELETE(request) {
  const auth = await requireAdmin(request);
  if (!auth.ok) return auth.response;

  try {
    const result = await resetContent(auth.email);
    const revisions = await listRevisions(15);
    emitMetric("portfolio.content.reset", 1, { outcome: "success" });
    return jsonResponse(
      { ok: true, content: result.content, revisions, storageMode: result.mode },
      200,
      { "Cache-Control": "no-store" }
    );
  } catch (err) {
    console.error("DELETE /api/admin/content failed:", err);
    emitMetric("portfolio.content.reset", 1, { outcome: "error" });
    return jsonResponse({ error: err?.message || "Failed to reset content" }, 500, {
      "Cache-Control": "no-store",
    });
  }
}

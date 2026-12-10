import { readContent } from "./_lib/storage.js";
import { emitMetric, jsonResponse } from "./_lib/http.js";

export async function GET(request) {
  const startedAt = performance.now();
  try {
    const url = new URL(request.url);
    const fresh = url.searchParams.get("fresh") === "1";
    const content = await readContent();

    emitMetric("portfolio.content.read", 1, { outcome: "success" });
    return jsonResponse(content, 200, {
      "Cache-Control": fresh
        ? "no-store"
        : "public, s-maxage=30, stale-while-revalidate=120",
    });
  } catch (err) {
    console.error("GET /api/content failed:", err);
    emitMetric("portfolio.content.read", 1, { outcome: "error" });
    return jsonResponse({ error: "Failed to load portfolio content" }, 500, {
      "Cache-Control": "no-store",
    });
  } finally {
    emitMetric("portfolio.content.read_duration_ms", performance.now() - startedAt);
  }
}

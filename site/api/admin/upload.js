import { handleUpload } from "@vercel/blob/client";
import { emitMetric, jsonResponse, requireAdmin } from "../_lib/http.js";

const ALLOWED_TYPES = ["application/pdf"];

export async function POST(request) {
  const startedAt = performance.now();
  try {
    const body = await request.json();

    if (body?.type === "blob.generate-client-token") {
      const auth = await requireAdmin(request);
      if (!auth.ok) return auth.response;

      if (!process.env.BLOB_READ_WRITE_TOKEN) {
        return jsonResponse(
          {
            error:
              "Vercel Blob is not configured (BLOB_READ_WRITE_TOKEN missing). Connect a Blob store on Vercel.",
          },
          503,
          { "Cache-Control": "no-store" }
        );
      }
    }

    const jsonResponseBody = await handleUpload({
      body,
      request,
      onBeforeGenerateToken: async () => ({
        allowedContentTypes: ALLOWED_TYPES,
        maximumSizeInBytes: 25 * 1024 * 1024, // 25 MB for PDF résumé
        addRandomSuffix: true,
      }),
      onUploadCompleted: async ({ blob }) => {
        console.log("Résumé Blob upload completed:", blob.pathname, blob.url);
      },
    });

    emitMetric("portfolio.admin.upload", 1, { outcome: "success" });
    return jsonResponse(jsonResponseBody, 200, { "Cache-Control": "no-store" });
  } catch (err) {
    console.error("POST /api/admin/upload failed:", err);
    emitMetric("portfolio.admin.upload", 1, { outcome: "error" });
    return jsonResponse({ error: err?.message || "Upload failed" }, 400, {
      "Cache-Control": "no-store",
    });
  } finally {
    emitMetric("portfolio.admin.upload_duration_ms", performance.now() - startedAt);
  }
}

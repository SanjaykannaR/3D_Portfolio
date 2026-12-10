import {
  authenticateRequest,
  getAllowedAdminEmail,
  getAuthMode,
  getClerkPublishableKey,
} from "../_lib/auth.js";
import { getStorageMode } from "../_lib/storage.js";
import { jsonResponse } from "../_lib/http.js";

export async function GET(request) {
  const authMode = getAuthMode();
  const auth = await authenticateRequest(request);
  return jsonResponse(
    {
      authenticated: auth.ok,
      email: auth.ok ? auth.email : null,
      authMode,
      publishableKey: getClerkPublishableKey(),
      allowedEmail: getAllowedAdminEmail(),
      storageMode: getStorageMode(),
      blobConfigured: Boolean(process.env.BLOB_READ_WRITE_TOKEN),
      devDefaultPassword: authMode === "local-dev",
    },
    200,
    { "Cache-Control": "no-store" }
  );
}

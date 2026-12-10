import test from "node:test";
import assert from "node:assert/strict";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
process.chdir(path.join(__dirname, "..", "site"));

const { DEFAULT_CONTENT, sanitizeContent } = await import("../site/api/_lib/defaults.js");
const {
  createLocalSessionToken,
  verifyLocalSessionToken,
  verifyLocalPassword,
} = await import("../site/api/_lib/auth.js");
const contentRoute = await import("../site/api/content.js");
const loginRoute = await import("../site/api/admin/login.js");
const logoutRoute = await import("../site/api/admin/logout.js");
const adminContentRoute = await import("../site/api/admin/content.js");
const revisionsRoute = await import("../site/api/admin/revisions.js");
const uploadRoute = await import("../site/api/admin/upload.js");

test("sanitizeContent preserves valid fields and rejects unsafe URLs/colors", () => {
  const cleaned = sanitizeContent({
    ...DEFAULT_CONTENT,
    theme: { ...DEFAULT_CONTENT.theme, accent: "not-a-color" },
    contact: {
      ...DEFAULT_CONTENT.contact,
      socials: [{ label: "Bad", url: "javascript:alert(1)" }],
    },
  });
  assert.equal(cleaned.theme.accent, DEFAULT_CONTENT.theme.accent);
  assert.equal(cleaned.contact.socials[0].url, "#");
});

test("Local dev session token signing & verification rejects tampering", () => {
  assert.equal(verifyLocalPassword("admin1234"), true);
  assert.equal(verifyLocalPassword("wrong-pass"), false);

  const token = createLocalSessionToken();
  assert.equal(verifyLocalSessionToken(token), "sanjaykanna75@gmail.com");
  assert.equal(verifyLocalSessionToken(`${token}tampered`), null);
});

test("Admin API enforces auth, persists edits, tracks revisions & rollback, and resets cleanly", async () => {
  const initToken = createLocalSessionToken();
  await adminContentRoute.DELETE(
    new Request("http://localhost/api/admin/content", {
      method: "DELETE",
      headers: { cookie: `portfolio_admin_session=${encodeURIComponent(initToken)}` },
    })
  );

  // Unauthenticated PUT -> 401
  const unauthPut = await adminContentRoute.PUT(
    new Request("http://localhost/api/admin/content", {
      method: "PUT",
      body: JSON.stringify(DEFAULT_CONTENT),
    })
  );
  assert.equal(unauthPut.status, 401);

  // Unauthenticated Blob token -> 401
  const unauthUpload = await uploadRoute.POST(
    new Request("http://localhost/api/admin/upload", {
      method: "POST",
      body: JSON.stringify({ type: "blob.generate-client-token" }),
    })
  );
  assert.equal(unauthUpload.status, 401);

  // Login -> cookie
  const goodLogin = await loginRoute.POST(
    new Request("http://localhost/api/admin/login", {
      method: "POST",
      body: JSON.stringify({ password: "admin1234" }),
    })
  );
  assert.equal(goodLogin.status, 200);
  const cookieHeader = goodLogin.headers.get("set-cookie").split(";")[0];

  // Save revision 1
  const rev1 = structuredClone(DEFAULT_CONTENT);
  rev1.brand.status = "Chennai · Revision One";
  await adminContentRoute.PUT(
    new Request("http://localhost/api/admin/content", {
      method: "PUT",
      headers: { cookie: cookieHeader },
      body: JSON.stringify({ ...rev1, _summary: "Rev 1" }),
    })
  );

  // Save revision 2
  const rev2 = structuredClone(DEFAULT_CONTENT);
  rev2.brand.status = "Bengaluru · Revision Two";
  await adminContentRoute.PUT(
    new Request("http://localhost/api/admin/content", {
      method: "PUT",
      headers: { cookie: cookieHeader },
      body: JSON.stringify({ ...rev2, _summary: "Rev 2" }),
    })
  );

  // Confirm Revision 2 is live
  const pub2 = await (await contentRoute.GET(new Request("http://localhost/api/content?fresh=1"))).json();
  assert.equal(pub2.brand.status, "Bengaluru · Revision Two");

  // List revisions and rollback to Rev 1
  const revsJson = await (
    await revisionsRoute.GET(
      new Request("http://localhost/api/admin/revisions", {
        headers: { cookie: cookieHeader },
      })
    )
  ).json();
  const rev1Entry = revsJson.revisions.find((r) => r.summary === "Rev 1");
  assert.ok(rev1Entry);

  const rollbackRes = await revisionsRoute.POST(
    new Request("http://localhost/api/admin/revisions", {
      method: "POST",
      headers: { cookie: cookieHeader },
      body: JSON.stringify({ id: rev1Entry.id }),
    })
  );
  assert.equal(rollbackRes.status, 200);

  const pubRestored = await (await contentRoute.GET(new Request("http://localhost/api/content?fresh=1"))).json();
  assert.equal(pubRestored.brand.status, "Chennai · Revision One");

  // Reset defaults & logout
  await adminContentRoute.DELETE(
    new Request("http://localhost/api/admin/content", {
      method: "DELETE",
      headers: { cookie: cookieHeader },
    })
  );
  const outRes = await logoutRoute.POST();
  assert.equal(outRes.status, 200);
});

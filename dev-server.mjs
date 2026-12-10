import http from "node:http";
import { createReadStream, existsSync, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SITE_DIR = path.join(__dirname, "site");
const PORT = Number(process.env.PORT || 4173);

process.chdir(SITE_DIR);

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".mjs": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".mp4": "video/mp4",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".pdf": "application/pdf",
};

const apiRoutes = {
  "/api/content": path.join(SITE_DIR, "api", "content.js"),
  "/api/admin/login": path.join(SITE_DIR, "api", "admin", "login.js"),
  "/api/admin/logout": path.join(SITE_DIR, "api", "admin", "logout.js"),
  "/api/admin/session": path.join(SITE_DIR, "api", "admin", "session.js"),
  "/api/admin/content": path.join(SITE_DIR, "api", "admin", "content.js"),
  "/api/admin/revisions": path.join(SITE_DIR, "api", "admin", "revisions.js"),
  "/api/admin/upload": path.join(SITE_DIR, "api", "admin", "upload.js"),
};

async function readBody(req) {
  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  return Buffer.concat(chunks);
}

async function handleApi(req, res, url) {
  const modPath = apiRoutes[url.pathname];
  if (!modPath) {
    res.writeHead(404, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ error: "Not found" }));
    return;
  }

  const mod = await import(`${pathToFileURL(modPath).href}?t=${Date.now()}`);
  const handler = mod[req.method];
  if (typeof handler !== "function") {
    res.writeHead(405, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ error: "Method not allowed" }));
    return;
  }

  const hasBody = !["GET", "HEAD"].includes(req.method);
  const body = hasBody ? await readBody(req) : undefined;
  const webReq = new Request(url.toString(), {
    method: req.method,
    headers: req.headers,
    body: body && body.length ? body : undefined,
  });

  const webRes = await handler(webReq);
  const headers = {};
  webRes.headers.forEach((v, k) => {
    headers[k] = v;
  });
  const setCookies = typeof webRes.headers.getSetCookie === "function"
    ? webRes.headers.getSetCookie()
    : [];
  if (setCookies.length) {
    headers["set-cookie"] = setCookies;
  }

  res.writeHead(webRes.status, headers);
  const buf = Buffer.from(await webRes.arrayBuffer());
  res.end(buf);
}

function serveStatic(req, res, url) {
  let reqPath = decodeURIComponent(url.pathname);
  if (reqPath === "/") reqPath = "/index.html";
  if (reqPath === "/admin") reqPath = "/admin.html";

  const filePath = path.resolve(SITE_DIR, `.${reqPath}`);
  if (!filePath.startsWith(SITE_DIR) || !existsSync(filePath) || statSync(filePath).isDirectory()) {
    res.writeHead(404, { "Content-Type": "text/plain" });
    res.end("Not found");
    return;
  }

  const ext = path.extname(filePath).toLowerCase();
  const contentType = MIME[ext] || "application/octet-stream";
  const stat = statSync(filePath);
  const range = req.headers.range;

  if (range) {
    const [startStr, endStr] = range.replace(/bytes=/, "").split("-");
    const start = Number(startStr);
    const end = endStr ? Number(endStr) : stat.size - 1;
    res.writeHead(206, {
      "Content-Range": `bytes ${start}-${end}/${stat.size}`,
      "Accept-Ranges": "bytes",
      "Content-Length": end - start + 1,
      "Content-Type": contentType,
    });
    createReadStream(filePath, { start, end }).pipe(res);
    return;
  }

  res.writeHead(200, {
    "Content-Length": stat.size,
    "Content-Type": contentType,
    "Accept-Ranges": "bytes",
  });
  createReadStream(filePath).pipe(res);
}

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, `http://${req.headers.host || `localhost:${PORT}`}`);
    if (url.pathname.startsWith("/api/")) {
      await handleApi(req, res, url);
    } else {
      serveStatic(req, res, url);
    }
  } catch (err) {
    console.error("Dev server error:", err);
    res.writeHead(500, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ error: "Internal Server Error" }));
  }
});

server.listen(PORT, () => {
  console.log(`Portfolio full-stack dev server listening at http://localhost:${PORT}`);
});

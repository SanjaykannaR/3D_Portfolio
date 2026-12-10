import { neon } from "@neondatabase/serverless";
import { readFile, writeFile, unlink } from "node:fs/promises";
import path from "node:path";
import { DEFAULT_CONTENT, sanitizeContent } from "./defaults.js";

const LOCAL_FILE = path.resolve(process.cwd(), ".local-cms.json");

let _sql = null;
let _schemaReady = false;

export function hasNeonConfigured() {
  return Boolean(process.env.DATABASE_URL);
}

export function getStorageMode() {
  if (hasNeonConfigured()) return "neon-postgres";
  if (process.env.VERCEL === "1") return "unconfigured";
  return "local-file";
}

function getSql() {
  if (!_sql) {
    _sql = neon(process.env.DATABASE_URL);
  }
  return _sql;
}

async function ensureSchema(sql) {
  if (_schemaReady) return;
  await sql`
    CREATE TABLE IF NOT EXISTS portfolio_config (
      id INTEGER PRIMARY KEY,
      content JSONB NOT NULL,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_by TEXT
    )
  `;
  await sql`
    CREATE TABLE IF NOT EXISTS portfolio_revisions (
      id SERIAL PRIMARY KEY,
      content JSONB NOT NULL,
      summary TEXT NOT NULL DEFAULT 'Content update',
      created_by TEXT,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;
  _schemaReady = true;
}

async function readLocalState() {
  try {
    const text = await readFile(LOCAL_FILE, "utf8");
    const parsed = JSON.parse(text);
    if (parsed && parsed.content) {
      return {
        content: sanitizeContent(parsed.content),
        revisions: Array.isArray(parsed.revisions) ? parsed.revisions : [],
      };
    }
    return { content: sanitizeContent(parsed), revisions: [] };
  } catch (err) {
    if (err && err.code === "ENOENT") {
      return { content: structuredClone(DEFAULT_CONTENT), revisions: [] };
    }
    throw err;
  }
}

export async function readContent() {
  const mode = getStorageMode();

  if (mode === "neon-postgres") {
    const sql = getSql();
    await ensureSchema(sql);
    const rows = await sql`SELECT content FROM portfolio_config WHERE id = 1 LIMIT 1`;
    if (!rows.length) return structuredClone(DEFAULT_CONTENT);
    const raw = rows[0].content;
    return sanitizeContent(typeof raw === "string" ? JSON.parse(raw) : raw);
  }

  if (mode === "local-file") {
    const local = await readLocalState();
    return local.content;
  }

  return structuredClone(DEFAULT_CONTENT);
}

export async function writeContent(payload, { summary = "Admin edit", actor = "admin" } = {}) {
  const sanitized = sanitizeContent(payload);
  const mode = getStorageMode();

  if (mode === "neon-postgres") {
    const sql = getSql();
    await ensureSchema(sql);
    const json = JSON.stringify(sanitized);
    await sql`
      INSERT INTO portfolio_config (id, content, updated_at, updated_by)
      VALUES (1, ${json}::jsonb, NOW(), ${actor})
      ON CONFLICT (id) DO UPDATE
      SET content = EXCLUDED.content, updated_at = NOW(), updated_by = EXCLUDED.updated_by
    `;
    await sql`
      INSERT INTO portfolio_revisions (content, summary, created_by)
      VALUES (${json}::jsonb, ${summary}, ${actor})
    `;
    return { content: sanitized, mode };
  }

  if (mode === "local-file") {
    const prev = await readLocalState();
    const nextId = (prev.revisions[0]?.id || 0) + 1;
    const revisions = [
      {
        id: nextId,
        summary,
        created_by: actor,
        created_at: new Date().toISOString(),
        content: sanitized,
      },
      ...prev.revisions,
    ].slice(0, 25);
    await writeFile(LOCAL_FILE, JSON.stringify({ content: sanitized, revisions }, null, 2), "utf8");
    return { content: sanitized, mode };
  }

  throw new Error(
    "Neon Postgres is not configured. Connect Neon in Vercel Marketplace (DATABASE_URL)."
  );
}

export async function listRevisions(limit = 15) {
  const mode = getStorageMode();

  if (mode === "neon-postgres") {
    const sql = getSql();
    await ensureSchema(sql);
    const rows = await sql`
      SELECT id, summary, created_by, created_at
      FROM portfolio_revisions
      ORDER BY id DESC
      LIMIT ${limit}
    `;
    return rows;
  }

  if (mode === "local-file") {
    const local = await readLocalState();
    return local.revisions.slice(0, limit).map(({ id, summary, created_by, created_at }) => ({
      id,
      summary,
      created_by,
      created_at,
    }));
  }

  return [];
}

export async function restoreRevision(revisionId, actor = "admin") {
  const idNum = Number(revisionId);
  if (!Number.isInteger(idNum) || idNum <= 0) {
    throw new Error("Invalid revision ID");
  }

  const mode = getStorageMode();

  if (mode === "neon-postgres") {
    const sql = getSql();
    await ensureSchema(sql);
    const rows = await sql`
      SELECT content FROM portfolio_revisions WHERE id = ${idNum} LIMIT 1
    `;
    if (!rows.length) throw new Error("Revision not found");
    const raw = rows[0].content;
    const target = typeof raw === "string" ? JSON.parse(raw) : raw;
    return writeContent(target, {
      summary: `Rollback to revision #${idNum}`,
      actor,
    });
  }

  if (mode === "local-file") {
    const local = await readLocalState();
    const found = local.revisions.find((r) => r.id === idNum);
    if (!found) throw new Error("Revision not found");
    return writeContent(found.content, {
      summary: `Rollback to revision #${idNum}`,
      actor,
    });
  }

  throw new Error("Neon Postgres is not configured.");
}

export async function resetContent(actor = "admin") {
  const mode = getStorageMode();

  if (mode === "neon-postgres") {
    return writeContent(DEFAULT_CONTENT, {
      summary: "Reset to defaults",
      actor,
    });
  }

  if (mode === "local-file") {
    try {
      await unlink(LOCAL_FILE);
    } catch (err) {
      if (!err || err.code !== "ENOENT") throw err;
    }
    return { content: structuredClone(DEFAULT_CONTENT), mode };
  }

  throw new Error("Neon Postgres is not configured.");
}

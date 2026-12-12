"use strict";

const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");

const ROOT_DIR = __dirname;
const PORT = Number(process.env.PORT) || 8765;
const HOST = process.env.HOST || "0.0.0.0";
const DATA_DIR = process.env.DATA_DIR || path.join(ROOT_DIR, "data");
const DB_PATH = process.env.DB_PATH || path.join(DATA_DIR, "orbis.sqlite");
const TURSO_DATABASE_URL = (process.env.TURSO_DATABASE_URL || "").trim();
const TURSO_AUTH_TOKEN = (process.env.TURSO_AUTH_TOKEN || "").trim();
const USE_TURSO = Boolean(TURSO_DATABASE_URL && TURSO_AUTH_TOKEN);

const SESSION_COOKIE = "orbis_sid";
const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 30; // 30 days
const RESERVED_ADMIN_KEYS = new Set(["admin", "administrator", "root", "superadmin"]);

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".ico": "image/x-icon",
  ".webp": "image/webp",
};

const PUBLIC_FILES = new Set([
  "/",
  "/index.html",
  "/styles.css",
  "/app.js",
  "/upsc-history.js",
  "/assets/d3.min.js",
  "/assets/countries.geojson",
  "/assets/country-facts.json",
  "/assets/states.geojson",
  "/assets/logo.svg",
]);

let localDb = null;
if (!USE_TURSO) {
  const { DatabaseSync } = require("node:sqlite");
  fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });
  localDb = new DatabaseSync(DB_PATH);
  localDb.exec("PRAGMA journal_mode = WAL;");
  localDb.exec("PRAGMA foreign_keys = ON;");
}

function getTursoPipelineEndpoint() {
  return (
    TURSO_DATABASE_URL.replace(/^libsql:\/\//i, "https://").replace(/\/+$/, "") +
    "/v2/pipeline"
  );
}

function encodeTursoArg(val) {
  if (val === null || val === undefined) return { type: "null" };
  if (typeof val === "number" && Number.isFinite(val)) {
    if (Number.isInteger(val)) return { type: "integer", value: String(val) };
    return { type: "float", value: val };
  }
  return { type: "text", value: String(val) };
}

function decodeTursoCell(cell) {
  if (!cell || cell.type === "null") return null;
  if (cell.type === "integer" || cell.type === "float") return Number(cell.value);
  return cell.value;
}

async function tursoPipeline(statements) {
  const requests = statements.map(({ sql, args = [] }) => ({
    type: "execute",
    stmt: {
      sql,
      args: args.map(encodeTursoArg),
    },
  }));
  requests.push({ type: "close" });

  const res = await fetch(getTursoPipelineEndpoint(), {
    method: "POST",
    headers: {
      Authorization: `Bearer ${TURSO_AUTH_TOKEN}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ requests }),
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => "");
    throw new Error(`Turso HTTP ${res.status}: ${errText.slice(0, 200)}`);
  }

  const json = await res.json();
  const out = [];
  for (let i = 0; i < statements.length; i++) {
    const item = json.results && json.results[i];
    if (!item || item.type === "error") {
      throw new Error(item?.error?.message || "Turso statement error");
    }
    const result = item.response?.result || { cols: [], rows: [] };
    const colNames = (result.cols || []).map((c) => c.name);
    const rows = (result.rows || []).map((r) => {
      const obj = {};
      for (let c = 0; c < colNames.length; c++) {
        obj[colNames[c]] = decodeTursoCell(r[c]);
      }
      return obj;
    });
    out.push(rows);
  }
  return out;
}

async function dbAll(sql, params = []) {
  if (USE_TURSO) {
    const [rows] = await tursoPipeline([{ sql, args: params }]);
    return rows;
  }
  return localDb.prepare(sql).all(...params);
}

async function dbGet(sql, params = []) {
  if (USE_TURSO) {
    const [rows] = await tursoPipeline([{ sql, args: params }]);
    return rows[0] || undefined;
  }
  return localDb.prepare(sql).get(...params);
}

async function dbRun(sql, params = []) {
  if (USE_TURSO) {
    await tursoPipeline([{ sql, args: params }]);
    return;
  }
  localDb.prepare(sql).run(...params);
}

async function initDatabase() {
  const schemaStatements = [
    `CREATE TABLE IF NOT EXISTS users (
      user_key TEXT PRIMARY KEY,
      username TEXT NOT NULL,
      canonical_key TEXT NOT NULL UNIQUE,
      role TEXT NOT NULL DEFAULT 'user',
      password_hash TEXT NOT NULL,
      created_at INTEGER NOT NULL
    )`,
    `CREATE TABLE IF NOT EXISTS user_progress (
      user_key TEXT PRIMARY KEY REFERENCES users(user_key) ON DELETE CASCADE,
      data_json TEXT NOT NULL,
      updated_at INTEGER NOT NULL
    )`,
    `CREATE TABLE IF NOT EXISTS sessions (
      token_hash TEXT PRIMARY KEY,
      user_key TEXT NOT NULL REFERENCES users(user_key) ON DELETE CASCADE,
      expires_at INTEGER NOT NULL,
      created_at INTEGER NOT NULL
    )`,
    `CREATE TABLE IF NOT EXISTS site_state (
      key TEXT PRIMARY KEY,
      value_json TEXT NOT NULL,
      updated_at INTEGER NOT NULL
    )`,
    `CREATE TABLE IF NOT EXISTS audit_log (
      id TEXT PRIMARY KEY,
      action TEXT NOT NULL,
      detail TEXT NOT NULL,
      actor TEXT NOT NULL,
      ts INTEGER NOT NULL
    )`,
  ];

  if (USE_TURSO) {
    await tursoPipeline(schemaStatements.map((sql) => ({ sql })));
  } else {
    for (const sql of schemaStatements) {
      localDb.exec(sql);
    }
  }
  await seedEnvAdminIfConfigured();
}

function normalizeUsernameDisplay(raw) {
  return String(raw || "")
    .trim()
    .replace(/^@+/, "")
    .replace(/\s+/g, " ")
    .slice(0, 32);
}

function getCanonicalUsernameKey(raw) {
  return normalizeUsernameDisplay(raw)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
}

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(String(password), salt, 64).toString("hex");
  return `scrypt:${salt}:${derived}`;
}

function verifyPassword(password, storedHash) {
  if (!storedHash || typeof storedHash !== "string") return false;
  const parts = storedHash.split(":");
  if (parts.length !== 3 || parts[0] !== "scrypt") return false;
  const [, salt, hexDigest] = parts;
  const derived = crypto.scryptSync(String(password), salt, 64);
  const target = Buffer.from(hexDigest, "hex");
  if (derived.length !== target.length) return false;
  return crypto.timingSafeEqual(derived, target);
}

function hashSessionToken(token) {
  return crypto.createHash("sha256").update(String(token)).digest("hex");
}

async function seedEnvAdminIfConfigured() {
  const envPass = process.env.ADMIN_PASSWORD;
  if (!envPass || envPass.length < 4) return;
  const rawName = normalizeUsernameDisplay(process.env.ADMIN_USERNAME || "admin") || "admin";
  const userKey = rawName.toLowerCase();
  const canonical = getCanonicalUsernameKey(rawName) || "admin";
  const existing = await dbGet(
    "SELECT user_key, role FROM users WHERE canonical_key = ? OR user_key = ?",
    [canonical, userKey]
  );
  if (existing) {
    if (existing.role !== "admin") {
      await dbRun("UPDATE users SET role = 'admin' WHERE user_key = ?", [existing.user_key]);
    }
    return;
  }
  const now = Date.now();
  await dbRun(
    "INSERT INTO users (user_key, username, canonical_key, role, password_hash, created_at) VALUES (?, ?, ?, 'admin', ?, ?)",
    [userKey, rawName, canonical, hashPassword(envPass), now]
  );
}

async function hasAnyAdmin() {
  const row = await dbGet("SELECT COUNT(*) AS cnt FROM users WHERE role = 'admin'");
  return Boolean(row && Number(row.cnt) > 0);
}

async function recordAudit(action, detail, actor = "system") {
  const id = `${Date.now()}-${crypto.randomBytes(3).toString("hex")}`;
  await dbRun(
    "INSERT INTO audit_log (id, action, detail, actor, ts) VALUES (?, ?, ?, ?, ?)",
    [id, String(action), String(detail), String(actor || "guest"), Date.now()]
  );
  await dbRun(
    "DELETE FROM audit_log WHERE id NOT IN (SELECT id FROM audit_log ORDER BY ts DESC LIMIT 120)"
  );
}

async function getSiteState(key, fallback) {
  const row = await dbGet("SELECT value_json FROM site_state WHERE key = ?", [key]);
  if (!row) return fallback;
  try {
    return JSON.parse(row.value_json);
  } catch (_) {
    return fallback;
  }
}

async function setSiteState(key, value) {
  await dbRun(
    `INSERT INTO site_state (key, value_json, updated_at)
     VALUES (?, ?, ?)
     ON CONFLICT(key) DO UPDATE SET value_json = excluded.value_json, updated_at = excluded.updated_at`,
    [key, JSON.stringify(value), Date.now()]
  );
}

async function getPublicState() {
  const [broadcast, focusCountry, customUpsc, adminExists] = await Promise.all([
    getSiteState("broadcast", ""),
    getSiteState("focus_country", ""),
    getSiteState("custom_upsc", []),
    hasAnyAdmin(),
  ]);
  return {
    broadcast: String(broadcast || ""),
    focusCountry: String(focusCountry || ""),
    customUpscEvents: Array.isArray(customUpsc) ? customUpsc : [],
    hasAdmin: adminExists,
  };
}

async function getUserProgress(userKey) {
  const row = await dbGet("SELECT data_json FROM user_progress WHERE user_key = ?", [userKey]);
  if (!row) return {};
  try {
    const parsed = JSON.parse(row.data_json);
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch (_) {
    return {};
  }
}

async function saveUserProgress(userKey, payload) {
  const clean = {
    solvedByArea: payload && typeof payload.solvedByArea === "object" ? payload.solvedByArea : {},
    revealedByArea:
      payload && typeof payload.revealedByArea === "object" ? payload.revealedByArea : {},
    missedNames: Array.isArray(payload?.missedNames)
      ? payload.missedNames.filter((x) => typeof x === "string").slice(0, 250)
      : [],
    theme: payload?.theme === "dark" ? "dark" : "light",
    font: typeof payload?.font === "string" ? payload.font : "sans",
  };
  await dbRun(
    `INSERT INTO user_progress (user_key, data_json, updated_at)
     VALUES (?, ?, ?)
     ON CONFLICT(user_key) DO UPDATE SET data_json = excluded.data_json, updated_at = excluded.updated_at`,
    [userKey, JSON.stringify(clean), Date.now()]
  );
}

function parseCookies(req) {
  const raw = req.headers.cookie || "";
  const out = {};
  for (const part of raw.split(";")) {
    const idx = part.indexOf("=");
    if (idx <= 0) continue;
    const k = part.slice(0, idx).trim();
    const v = part.slice(idx + 1).trim();
    out[k] = decodeURIComponent(v);
  }
  return out;
}

function isHttpsRequest(req) {
  if (req.socket && req.socket.encrypted) return true;
  const proto = req.headers["x-forwarded-proto"];
  return typeof proto === "string" && proto.split(",")[0].trim().toLowerCase() === "https";
}

function setSessionCookie(req, res, token) {
  const maxAge = Math.floor(SESSION_TTL_MS / 1000);
  const parts = [
    `${SESSION_COOKIE}=${encodeURIComponent(token)}`,
    `Max-Age=${maxAge}`,
    "Path=/",
    "HttpOnly",
    "SameSite=Lax",
  ];
  if (isHttpsRequest(req)) parts.push("Secure");
  res.setHeader("Set-Cookie", parts.join("; "));
}

function clearSessionCookie(req, res) {
  const parts = [
    `${SESSION_COOKIE}=`,
    "Max-Age=0",
    "Path=/",
    "HttpOnly",
    "SameSite=Lax",
  ];
  if (isHttpsRequest(req)) parts.push("Secure");
  res.setHeader("Set-Cookie", parts.join("; "));
}

async function createSession(userKey) {
  const rawToken = crypto.randomBytes(32).toString("hex");
  const now = Date.now();
  await dbRun("DELETE FROM sessions WHERE expires_at < ?", [now]);
  await dbRun(
    "INSERT INTO sessions (token_hash, user_key, expires_at, created_at) VALUES (?, ?, ?, ?)",
    [hashSessionToken(rawToken), userKey, now + SESSION_TTL_MS, now]
  );
  return rawToken;
}

async function getAuthenticatedUser(req) {
  const cookies = parseCookies(req);
  const rawToken = cookies[SESSION_COOKIE];
  if (!rawToken) return null;
  const row = await dbGet(
    `SELECT u.user_key, u.username, u.canonical_key, u.role, u.created_at, s.expires_at
     FROM sessions s
     JOIN users u ON u.user_key = s.user_key
     WHERE s.token_hash = ?`,
    [hashSessionToken(rawToken)]
  );
  if (!row) return null;
  if (Number(row.expires_at) < Date.now()) {
    await dbRun("DELETE FROM sessions WHERE token_hash = ?", [hashSessionToken(rawToken)]);
    return null;
  }
  return {
    userKey: row.user_key,
    username: row.username,
    canonicalKey: row.canonical_key,
    role: row.role === "admin" ? "admin" : "user",
    createdAt: Number(row.created_at),
  };
}

// Simple per-IP sliding window rate limiter for auth routes
const authRateMap = new Map();
function checkAuthRateLimit(req) {
  const ipRaw = req.headers["x-forwarded-for"] || req.socket.remoteAddress || "unknown";
  const ip = String(ipRaw).split(",")[0].trim();
  const now = Date.now();
  const windowMs = 60 * 1000;
  const maxAttempts = 30;
  const history = (authRateMap.get(ip) || []).filter((ts) => now - ts < windowMs);
  if (history.length >= maxAttempts) {
    authRateMap.set(ip, history);
    return false;
  }
  history.push(now);
  authRateMap.set(ip, history);
  if (authRateMap.size > 2000) {
    for (const [k, list] of authRateMap.entries()) {
      if (!list.length || now - list[list.length - 1] > windowMs) {
        authRateMap.delete(k);
      }
    }
  }
  return true;
}

function applySecurityHeaders(res) {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  res.setHeader("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
}

function sendJson(res, statusCode, data) {
  applySecurityHeaders(res);
  res.writeHead(statusCode, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
  });
  res.end(JSON.stringify(data));
}

function readJsonBody(req, limitBytes = 256 * 1024) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    req.on("data", (chunk) => {
      size += chunk.length;
      if (size > limitBytes) {
        reject(new Error("Payload too large"));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on("end", () => {
      if (!chunks.length) {
        resolve({});
        return;
      }
      try {
        resolve(JSON.parse(Buffer.concat(chunks).toString("utf8")));
      } catch (_) {
        reject(new Error("Invalid JSON body"));
      }
    });
    req.on("error", reject);
  });
}

async function checkUsernameCandidate(rawUsername) {
  const clean = normalizeUsernameDisplay(rawUsername);
  const canonical = getCanonicalUsernameKey(clean);
  if (!clean) {
    return { valid: false, available: false, reason: "empty", clean, canonical };
  }
  if (canonical.length < 2) {
    return {
      valid: false,
      available: false,
      reason: "too_short",
      clean,
      canonical,
    };
  }
  if (RESERVED_ADMIN_KEYS.has(canonical)) {
    return {
      valid: true,
      available: false,
      reason: "reserved",
      clean,
      canonical,
    };
  }
  const existing = await dbGet(
    "SELECT user_key, username FROM users WHERE canonical_key = ? OR user_key = ?",
    [canonical, clean.toLowerCase()]
  );
  if (existing) {
    return {
      valid: true,
      available: false,
      reason: "taken",
      matchedUsername: existing.username,
      clean,
      canonical,
    };
  }
  return { valid: true, available: true, reason: "ok", clean, canonical };
}

async function requireAdmin(req, res) {
  const user = await getAuthenticatedUser(req);
  if (!user) {
    sendJson(res, 401, { error: "Sign in required." });
    return null;
  }
  if (user.role !== "admin") {
    sendJson(res, 403, { error: "Admin access required." });
    return null;
  }
  return user;
}

async function buildAdminDashboardPayload() {
  const [userRows, progressRows, auditLog, publicState] = await Promise.all([
    dbAll("SELECT user_key, username, canonical_key, role, created_at FROM users ORDER BY created_at ASC"),
    dbAll("SELECT user_key, data_json FROM user_progress"),
    dbAll("SELECT id, action, detail, actor, ts FROM audit_log ORDER BY ts DESC LIMIT 60"),
    getPublicState(),
  ]);

  const progressMap = new Map();
  for (const row of progressRows) {
    try {
      progressMap.set(row.user_key, JSON.parse(row.data_json) || {});
    } catch (_) {
      progressMap.set(row.user_key, {});
    }
  }

  const accounts = userRows.map((u) => ({
    userKey: u.user_key,
    username: u.username,
    canonicalKey: u.canonical_key,
    role: u.role === "admin" ? "admin" : "user",
    createdAt: Number(u.created_at),
    progress: progressMap.get(u.user_key) || {},
  }));

  return {
    accounts,
    auditLog: auditLog.map((a) => ({ ...a, ts: Number(a.ts) })),
    ...publicState,
  };
}

function serveStatic(req, res, pathname) {
  const cleanPath = pathname === "/" ? "/index.html" : pathname;
  if (!PUBLIC_FILES.has(cleanPath)) {
    applySecurityHeaders(res);
    res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("Not found");
    return;
  }
  const absPath = path.join(ROOT_DIR, cleanPath.slice(1));
  if (!absPath.startsWith(ROOT_DIR)) {
    res.writeHead(403);
    res.end("Forbidden");
    return;
  }
  fs.readFile(absPath, (err, buf) => {
    if (err) {
      res.writeHead(404);
      res.end("Not found");
      return;
    }
    const ext = path.extname(absPath).toLowerCase();
    applySecurityHeaders(res);
    res.writeHead(200, {
      "Content-Type": MIME_TYPES[ext] || "application/octet-stream",
      "Cache-Control": ext === ".html" ? "no-cache" : "public, max-age=3600",
    });
    res.end(buf);
  });
}

async function handleApi(req, res, parsedUrl) {
  const { pathname, searchParams } = parsedUrl;
  const method = req.method || "GET";

  if (pathname === "/api/health" && method === "GET") {
    sendJson(res, 200, { ok: true, hasAdmin: await hasAnyAdmin(), storage: USE_TURSO ? "turso" : "sqlite" });
    return;
  }

  if (pathname === "/api/public-state" && method === "GET") {
    sendJson(res, 200, await getPublicState());
    return;
  }

  if (pathname === "/api/username-check" && method === "GET") {
    const check = await checkUsernameCandidate(searchParams.get("u") || "");
    sendJson(res, 200, check);
    return;
  }

  if (pathname === "/api/me" && method === "GET") {
    const [user, adminExists] = await Promise.all([getAuthenticatedUser(req), hasAnyAdmin()]);
    if (!user) {
      sendJson(res, 200, { user: null, progress: null, hasAdmin: adminExists });
      return;
    }
    sendJson(res, 200, {
      user,
      progress: await getUserProgress(user.userKey),
      hasAdmin: adminExists,
    });
    return;
  }

  if (pathname === "/api/me/progress" && method === "PUT") {
    const user = await getAuthenticatedUser(req);
    if (!user) {
      sendJson(res, 401, { error: "Not signed in." });
      return;
    }
    const body = await readJsonBody(req);
    await saveUserProgress(user.userKey, body);
    sendJson(res, 200, { ok: true });
    return;
  }

  if (pathname.startsWith("/api/auth/") && method === "POST") {
    if (!checkAuthRateLimit(req)) {
      sendJson(res, 429, { error: "Too many authentication requests. Wait a minute and try again." });
      return;
    }
    const body = await readJsonBody(req);

    if (pathname === "/api/auth/signout") {
      const cookies = parseCookies(req);
      if (cookies[SESSION_COOKIE]) {
        await dbRun("DELETE FROM sessions WHERE token_hash = ?", [
          hashSessionToken(cookies[SESSION_COOKIE]),
        ]);
      }
      clearSessionCookie(req, res);
      sendJson(res, 200, { ok: true });
      return;
    }

    if (pathname === "/api/auth/bootstrap-admin") {
      if (await hasAnyAdmin()) {
        sendJson(res, 403, { error: "Admin account already exists. Use Sign in." });
        return;
      }
      const clean = normalizeUsernameDisplay(body.username || "admin");
      const canonical = getCanonicalUsernameKey(clean);
      const password = String(body.password || "");
      if (canonical.length < 2) {
        sendJson(res, 400, { error: "Admin username must include at least 2 letters or numbers." });
        return;
      }
      if (password.length < 6) {
        sendJson(res, 400, { error: "Admin password must be at least 6 characters." });
        return;
      }
      const existing = await dbGet(
        "SELECT user_key FROM users WHERE canonical_key = ? OR user_key = ?",
        [canonical, clean.toLowerCase()]
      );
      if (existing) {
        sendJson(res, 409, { error: "Username is already registered." });
        return;
      }
      const userKey = clean.toLowerCase();
      const now = Date.now();
      await dbRun(
        "INSERT INTO users (user_key, username, canonical_key, role, password_hash, created_at) VALUES (?, ?, ?, 'admin', ?, ?)",
        [userKey, clean, canonical, hashPassword(password), now]
      );
      await saveUserProgress(userKey, body.progress || {});
      const token = await createSession(userKey);
      setSessionCookie(req, res, token);
      await recordAudit("ADMIN_CLAIMED", `Claimed initial owner Admin ID @${clean}`, clean);
      sendJson(res, 201, {
        user: { userKey, username: clean, canonicalKey: canonical, role: "admin", createdAt: now },
        progress: await getUserProgress(userKey),
        hasAdmin: true,
      });
      return;
    }

    if (pathname === "/api/auth/signup") {
      const check = await checkUsernameCandidate(body.username);
      const password = String(body.password || "");
      if (!check.valid) {
        sendJson(res, 400, { error: "Username must include at least 2 letters or numbers." });
        return;
      }
      if (!check.available) {
        if (check.reason === "reserved") {
          await recordAudit("DUPLICATE_BLOCKED", `Blocked reserved signup "${check.clean}"`, "guest");
          sendJson(res, 409, { error: "That username is reserved for Admin. Sign in instead." });
          return;
        }
        await recordAudit(
          "DUPLICATE_BLOCKED",
          `Blocked duplicate signup "${check.clean}" (matches @${check.matchedUsername})`,
          "guest"
        );
        sendJson(res, 409, {
          error: `Username "@${check.matchedUsername}" is already taken — choose a different one.`,
        });
        return;
      }
      if (password.length < 4) {
        sendJson(res, 400, { error: "Password must be at least 4 characters." });
        return;
      }
      const userKey = check.clean.toLowerCase();
      const now = Date.now();
      try {
        await dbRun(
          "INSERT INTO users (user_key, username, canonical_key, role, password_hash, created_at) VALUES (?, ?, ?, 'user', ?, ?)",
          [userKey, check.clean, check.canonical, hashPassword(password), now]
        );
      } catch (_) {
        sendJson(res, 409, { error: "Username already exists." });
        return;
      }
      await saveUserProgress(userKey, body.progress || {});
      const token = await createSession(userKey);
      setSessionCookie(req, res, token);
      await recordAudit("USER_CREATED", `Signed up @${check.clean}`, "guest");
      sendJson(res, 201, {
        user: {
          userKey,
          username: check.clean,
          canonicalKey: check.canonical,
          role: "user",
          createdAt: now,
        },
        progress: await getUserProgress(userKey),
      });
      return;
    }

    if (pathname === "/api/auth/signin") {
      const clean = normalizeUsernameDisplay(body.username);
      const canonical = getCanonicalUsernameKey(clean);
      const password = String(body.password || "");
      const row = await dbGet(
        "SELECT user_key, username, canonical_key, role, password_hash, created_at FROM users WHERE canonical_key = ? OR user_key = ?",
        [canonical, clean.toLowerCase()]
      );
      if (!row || !verifyPassword(password, row.password_hash)) {
        sendJson(res, 401, { error: "Invalid username or password." });
        return;
      }
      const token = await createSession(row.user_key);
      setSessionCookie(req, res, token);
      if (row.role === "admin") {
        await recordAudit("ADMIN_LOGIN", `@${row.username} opened Command Deck`, row.username);
      }
      sendJson(res, 200, {
        user: {
          userKey: row.user_key,
          username: row.username,
          canonicalKey: row.canonical_key,
          role: row.role === "admin" ? "admin" : "user",
          createdAt: Number(row.created_at),
        },
        progress: await getUserProgress(row.user_key),
      });
      return;
    }
  }

  // Admin endpoints
  if (pathname.startsWith("/api/admin/")) {
    const admin = await requireAdmin(req, res);
    if (!admin) return;

    if (pathname === "/api/admin/dashboard" && method === "GET") {
      sendJson(res, 200, await buildAdminDashboardPayload());
      return;
    }

    if (pathname === "/api/admin/users" && method === "POST") {
      const body = await readJsonBody(req);
      const check = await checkUsernameCandidate(body.username);
      const password = String(body.password || "");
      const role = body.role === "admin" ? "admin" : "user";

      if (!check.valid) {
        sendJson(res, 400, { error: "Username must include at least 2 letters or numbers." });
        return;
      }
      if (!check.available) {
        await recordAudit(
          "DUPLICATE_BLOCKED",
          `Admin create rejected duplicate "${check.clean}"`,
          admin.username
        );
        sendJson(res, 409, {
          error: `Duplicate blocked: "@${check.matchedUsername || check.clean}" already exists.`,
        });
        return;
      }
      if (password.length < 4) {
        sendJson(res, 400, { error: "Password must be at least 4 characters." });
        return;
      }
      const userKey = check.clean.toLowerCase();
      const now = Date.now();
      await dbRun(
        "INSERT INTO users (user_key, username, canonical_key, role, password_hash, created_at) VALUES (?, ?, ?, ?, ?, ?)",
        [userKey, check.clean, check.canonical, role, hashPassword(password), now]
      );
      await saveUserProgress(userKey, {});
      await recordAudit("USER_CREATED", `Provisioned @${check.clean} (${role})`, admin.username);
      sendJson(res, 201, await buildAdminDashboardPayload());
      return;
    }

    const roleMatch = pathname.match(/^\/api\/admin\/users\/([^/]+)\/role$/);
    if (roleMatch && method === "PATCH") {
      const targetKey = decodeURIComponent(roleMatch[1]);
      const target = await dbGet("SELECT user_key, username, role FROM users WHERE user_key = ?", [targetKey]);
      if (!target) {
        sendJson(res, 404, { error: "User not found." });
        return;
      }
      const nextRole = target.role === "admin" ? "user" : "admin";
      if (nextRole === "user") {
        const cntRow = await dbGet("SELECT COUNT(*) AS cnt FROM users WHERE role = 'admin'");
        if (Number(cntRow?.cnt || 0) <= 1 || targetKey === admin.userKey) {
          sendJson(res, 400, { error: "Cannot demote the last active Admin." });
          return;
        }
      }
      await dbRun("UPDATE users SET role = ? WHERE user_key = ?", [nextRole, targetKey]);
      await recordAudit("ROLE_UPDATED", `@${target.username} → ${nextRole}`, admin.username);
      sendJson(res, 200, await buildAdminDashboardPayload());
      return;
    }

    const passMatch = pathname.match(/^\/api\/admin\/users\/([^/]+)\/password$/);
    if (passMatch && method === "PATCH") {
      const targetKey = decodeURIComponent(passMatch[1]);
      const body = await readJsonBody(req);
      const nextPass = String(body.password || "");
      if (nextPass.length < 4) {
        sendJson(res, 400, { error: "Password must be at least 4 characters." });
        return;
      }
      const target = await dbGet("SELECT user_key, username FROM users WHERE user_key = ?", [targetKey]);
      if (!target) {
        sendJson(res, 404, { error: "User not found." });
        return;
      }
      await dbRun("UPDATE users SET password_hash = ? WHERE user_key = ?", [
        hashPassword(nextPass),
        targetKey,
      ]);
      await recordAudit("PASSWORD_RESET", `Reset password for @${target.username}`, admin.username);
      sendJson(res, 200, await buildAdminDashboardPayload());
      return;
    }

    const progMatch = pathname.match(/^\/api\/admin\/users\/([^/]+)\/progress$/);
    if (progMatch && method === "DELETE") {
      const targetKey = decodeURIComponent(progMatch[1]);
      const target = await dbGet("SELECT user_key, username FROM users WHERE user_key = ?", [targetKey]);
      if (!target) {
        sendJson(res, 404, { error: "User not found." });
        return;
      }
      await dbRun("DELETE FROM user_progress WHERE user_key = ?", [targetKey]);
      await recordAudit("PROGRESS_RESET", `Cleared saved progress for @${target.username}`, admin.username);
      sendJson(res, 200, await buildAdminDashboardPayload());
      return;
    }

    const delUserMatch = pathname.match(/^\/api\/admin\/users\/([^/]+)$/);
    if (delUserMatch && method === "DELETE") {
      const targetKey = decodeURIComponent(delUserMatch[1]);
      if (targetKey === admin.userKey) {
        sendJson(res, 400, { error: "Cannot delete your own active Admin account." });
        return;
      }
      const target = await dbGet("SELECT user_key, username, role FROM users WHERE user_key = ?", [targetKey]);
      if (!target) {
        sendJson(res, 404, { error: "User not found." });
        return;
      }
      if (target.role === "admin") {
        const cntRow = await dbGet("SELECT COUNT(*) AS cnt FROM users WHERE role = 'admin'");
        if (Number(cntRow?.cnt || 0) <= 1) {
          sendJson(res, 400, { error: "Cannot delete the last Admin account." });
          return;
        }
      }
      await dbRun("DELETE FROM sessions WHERE user_key = ?", [targetKey]);
      await dbRun("DELETE FROM user_progress WHERE user_key = ?", [targetKey]);
      await dbRun("DELETE FROM users WHERE user_key = ?", [targetKey]);
      await recordAudit("ACCOUNT_DELETED", `Removed account @${target.username}`, admin.username);
      sendJson(res, 200, await buildAdminDashboardPayload());
      return;
    }

    if (pathname === "/api/admin/studio/broadcast" && method === "POST") {
      const body = await readJsonBody(req);
      const text = String(body.text || "").trim().slice(0, 140);
      await setSiteState("broadcast", text);
      if (text) await recordAudit("BROADCAST_PUBLISHED", text, admin.username);
      else await recordAudit("BROADCAST_CLEARED", "Cleared global banner notice", admin.username);
      sendJson(res, 200, await buildAdminDashboardPayload());
      return;
    }

    if (pathname === "/api/admin/studio/focus" && method === "POST") {
      const body = await readJsonBody(req);
      const country = String(body.country || "").trim().slice(0, 80);
      await setSiteState("focus_country", country);
      if (country) await recordAudit("FOCUS_PINNED", `Pinned ${country}`, admin.username);
      sendJson(res, 200, await buildAdminDashboardPayload());
      return;
    }

    if (pathname === "/api/admin/studio/upsc" && method === "POST") {
      const body = await readJsonBody(req);
      const yearNum = Number.parseInt(body.year, 10);
      const title = String(body.title || "").trim().slice(0, 120);
      const place = String(body.place || "").trim().slice(0, 120);
      const ruler = String(body.ruler || "").trim().slice(0, 120);
      const leaders = String(body.leaders || "—").trim().slice(0, 140);
      const point = String(body.point || "").trim().slice(0, 260);
      const era = ["advent", "company", "crown", "gandhian"].includes(body.era)
        ? body.era
        : "gandhian";
      const coords =
        Array.isArray(body.coords) && body.coords.length === 2
          ? [Number(body.coords[0]) || 77.21, Number(body.coords[1]) || 28.61]
          : [77.21, 28.61];
      if (!Number.isFinite(yearNum) || !title || !place || !ruler || !point) {
        sendJson(res, 400, { error: "Fill all required UPSC fields." });
        return;
      }
      const existing = await getSiteState("custom_upsc", []);
      const list = Array.isArray(existing) ? existing : [];
      list.push({
        id: `custom-${yearNum}-${crypto.randomBytes(3).toString("hex")}`,
        year: yearNum,
        yearLabel: String(yearNum),
        era,
        title,
        place,
        coords,
        viewScope: "india",
        ruler,
        leaders,
        points: [point],
      });
      await setSiteState("custom_upsc", list);
      await recordAudit("CUSTOM_UPSC_ADDED", `${yearNum} — ${title}`, admin.username);
      sendJson(res, 201, await buildAdminDashboardPayload());
      return;
    }

    const upscDelMatch = pathname.match(/^\/api\/admin\/studio\/upsc\/([^/]+)$/);
    if (upscDelMatch && method === "DELETE") {
      const targetId = decodeURIComponent(upscDelMatch[1]);
      const existing = await getSiteState("custom_upsc", []);
      const list = Array.isArray(existing) ? existing : [];
      const removed = list.find((e) => e.id === targetId);
      await setSiteState(
        "custom_upsc",
        list.filter((e) => e.id !== targetId)
      );
      if (removed) {
        await recordAudit("CUSTOM_UPSC_REMOVED", `${removed.yearLabel} ${removed.title}`, admin.username);
      }
      sendJson(res, 200, await buildAdminDashboardPayload());
      return;
    }

    if (pathname === "/api/admin/password" && method === "POST") {
      const body = await readJsonBody(req);
      const currentPassword = String(body.currentPassword || "");
      const newPassword = String(body.newPassword || "");
      if (newPassword.length < 4) {
        sendJson(res, 400, { error: "New password must be at least 4 characters." });
        return;
      }
      const rec = await dbGet("SELECT password_hash FROM users WHERE user_key = ?", [admin.userKey]);
      if (!rec || !verifyPassword(currentPassword, rec.password_hash)) {
        sendJson(res, 401, { error: "Current password is incorrect." });
        return;
      }
      await dbRun("UPDATE users SET password_hash = ? WHERE user_key = ?", [
        hashPassword(newPassword),
        admin.userKey,
      ]);
      await recordAudit("ADMIN_PASS_CHANGED", `Updated passcode for @${admin.username}`, admin.username);
      sendJson(res, 200, await buildAdminDashboardPayload());
      return;
    }

    if (pathname === "/api/admin/audit" && method === "DELETE") {
      await dbRun("DELETE FROM audit_log");
      sendJson(res, 200, await buildAdminDashboardPayload());
      return;
    }

    if (pathname === "/api/admin/export" && method === "GET") {
      const snapshot = {
        exportedAt: new Date().toISOString(),
        ...(await buildAdminDashboardPayload()),
      };
      sendJson(res, 200, snapshot);
      return;
    }
  }

  sendJson(res, 404, { error: "API route not found." });
}

const server = http.createServer(async (req, res) => {
  try {
    const parsedUrl = new URL(req.url || "/", `http://${req.headers.host || "localhost"}`);
    if (parsedUrl.pathname.startsWith("/api/")) {
      await handleApi(req, res, parsedUrl);
      return;
    }
    if (req.method !== "GET" && req.method !== "HEAD") {
      res.writeHead(405);
      res.end("Method Not Allowed");
      return;
    }
    serveStatic(req, res, parsedUrl.pathname);
  } catch (err) {
    console.error("Request error:", err);
    sendJson(res, 500, { error: "Internal server error" });
  }
});

initDatabase()
  .then(async () => {
    const adminReady = await hasAnyAdmin();
    server.listen(PORT, HOST, () => {
      console.log(`Orbis server listening on http://${HOST}:${PORT}`);
      console.log(
        `Storage: ${USE_TURSO ? "Turso Cloud SQLite" : DB_PATH} | Admin configured: ${adminReady}`
      );
    });
  })
  .catch((err) => {
    console.error("Database initialization failed:", err);
    process.exit(1);
  });

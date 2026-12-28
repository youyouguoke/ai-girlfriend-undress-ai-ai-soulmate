// First-party measurement. Pages post task_start, task_complete, export and
// page_view. Server-only names are written by recordServerEvent, never by a page.

const PAGE_NAMES = new Set(["task_start", "task_complete", "export", "page_view"]);
const SERVER_NAMES = new Set(["checkout_started", "purchase", "refund"]);
const NAME = /^[a-z][a-z0-9_]{1,39}$/;
const EVT_ID = /^evt_[0-9a-f]{16}$/;
const HEX = "0123456789abcdef";

function randomHex(bytes) {
  const values = new Uint8Array(bytes);
  crypto.getRandomValues(values);
  let out = "";
  for (const value of values) out += HEX[value >> 4] + HEX[value & 15];
  return out;
}

function json(body, status) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" },
  });
}

function sanitizeProps(raw) {
  const props = {};
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return props;
  const keys = Object.keys(raw).slice(0, 12);
  for (const key of keys) {
    if (!/^[a-zA-Z][a-zA-Z0-9_]{0,39}$/.test(key) || key === "site_version_id") continue;
    const value = raw[key];
    if (typeof value === "string") props[key] = value.slice(0, 200);
    else if (typeof value === "boolean") props[key] = value;
    else if (typeof value === "number" && Number.isFinite(value)) props[key] = value;
  }
  return props;
}

function eventRow(body, env) {
  const name = typeof body?.name === "string" ? body.name : "";
  if (!NAME.test(name) || SERVER_NAMES.has(name) || !PAGE_NAMES.has(name)) return { error: "invalid_name" };
  const path = typeof body.path === "string" && body.path.startsWith("/") && body.path.length <= 200 ? body.path : "";
  if (!path) return { error: "invalid_path" };
  const props = sanitizeProps(body.props);
  if (env?.SHIPSITE_ENVIRONMENT === "preview" || body.probe === 1 || body.probe === true) props.probe = 1;
  const occurredAt = typeof body.occurred_at === "string" && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/.test(body.occurred_at)
    ? body.occurred_at.slice(0, 40)
    : new Date().toISOString();
  const sid = typeof body.sid === "string" && /^[0-9a-f]{16}$/.test(body.sid) ? body.sid : "";
  const id = typeof body.id === "string" && EVT_ID.test(body.id) ? body.id : `evt_${randomHex(16)}`;
  return { id, name, path, props: JSON.stringify(props), occurredAt, sid };
}

/** Server-only events. id is always evs_ + 16 lowercase hex. Never retag history. */
export async function recordServerEvent(env, name, props, path = "/pricing/") {
  if (!SERVER_NAMES.has(name) || !env?.DB) return null;
  const id = `evs_${randomHex(16)}`;
  const stored = sanitizeProps(props);
  const version = env.SHIPSITE_EVENT_VERSION;
  if (name === "checkout_started" && typeof version === "string" && /^ver_[a-zA-Z0-9_.-]{1,124}$/.test(version)) {
    stored.site_version_id = version;
  }
  await env.DB.prepare(
    "INSERT INTO shipsite_events (id, name, path, props, occurred_at, sid) VALUES (?, ?, ?, ?, ?, ?)",
  ).bind(id, name, path, JSON.stringify(stored), new Date().toISOString(), "").run();
  return id;
}

export async function handleEvents(request, env) {
  if (request.method !== "POST") return json({ error: "method_not_allowed" }, 405);
  let body;
  try { body = await request.json(); } catch { return json({ error: "invalid_json" }, 400); }
  const rows = Array.isArray(body?.events) ? body.events.slice(0, 20) : [body];
  if (!rows.length) return json({ error: "empty" }, 400);
  const parsed = [];
  for (const row of rows) {
    const event = eventRow(row, env);
    if (event.error) return json({ error: event.error }, 400);
    parsed.push(event);
  }
  if (!env.DB) return json({ error: "events_unavailable" }, 503);
  const statement = env.DB.prepare(
    "INSERT INTO shipsite_events (id, name, path, props, occurred_at, sid) VALUES (?, ?, ?, ?, ?, ?) ON CONFLICT(id) DO NOTHING",
  );
  await env.DB.batch(parsed.map((row) => statement.bind(row.id, row.name, row.path, row.props, row.occurredAt, row.sid)));
  return json({ ok: true, stored: parsed.length }, 200);
}

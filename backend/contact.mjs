const HOUR_MS = 60 * 60 * 1000;
const CONTACT_LIMIT = 5;

function json(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" },
  });
}

function clientKey(request) {
  const visit = request.headers.get("x-shipsite-qa-visit");
  if (visit) return `contact:qa:${visit.trim().slice(0, 80)}`;
  const forwarded = request.headers.get("cf-connecting-ip") || request.headers.get("x-forwarded-for") || "unknown";
  return `contact:${forwarded.split(",")[0].trim().slice(0, 80)}`;
}

export async function handleContact(request, env) {
  if (!env.DB) return json({ error: "storage_unavailable" }, 503);
  let body;
  try { body = await request.json(); } catch { return json({ error: "invalid_body" }, 400); }
  const email = String(body?.email || "").trim();
  const message = String(body?.message || "").trim();
  const name = String(body?.name || "").trim().slice(0, 120);
  const path = String(body?.path || "/contact/").slice(0, 200);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 200) return json({ error: "email_required" }, 400);
  if (message.length < 2 || message.length > 4000) return json({ error: "message_required" }, 400);

  const now = Date.now();
  const key = clientKey(request);
  await env.DB.prepare("DELETE FROM chat_rate WHERE expires_at < ?").bind(now).run();
  const prior = await env.DB.prepare("SELECT hits FROM chat_rate WHERE bucket_key=?").bind(key).first();
  if (Number(prior?.hits || 0) >= CONTACT_LIMIT) return json({ error: "rate_limited" }, 429);
  await env.DB.prepare(
    "INSERT INTO chat_rate (bucket_key, hits, expires_at) VALUES (?, 1, ?) ON CONFLICT(bucket_key) DO UPDATE SET hits = hits + 1",
  ).bind(key, now + HOUR_MS).run();

  const id = `msg_${[...crypto.getRandomValues(new Uint8Array(8))].map((b) => b.toString(16).padStart(2, "0")).join("")}`;
  const payload = JSON.stringify({ name, email, message });
  await env.DB.prepare(
    "INSERT INTO shipsite_contact_messages (id, path, payload, created_at) VALUES (?, ?, ?, ?)",
  ).bind(id, path, payload, new Date(now).toISOString()).run();
  return json({ ok: true, id });
}

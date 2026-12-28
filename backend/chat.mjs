// Cloud replies for a paid fictional adult companion.
// Characters, personas and messages stay in the request. Nothing is stored.

const ALLOWANCE = { free: 0, plus: 400, studio: 1200 };
const MAX_CHARS = 2000;
const MAX_HISTORY = 8;
const MAX_OUTPUT_TOKENS = 800;
const MINUTE_LIMIT = 20;
const RATE_TTL_MS = 2 * 60 * 60 * 1000;

const REFUSAL = {
  age_gate: "Confirm you are 18 or older before a cloud reply.",
  character_age: "The character must be 18 to 99.",
  policy: "This chat stays fictional and adult. It will not continue that request.",
};

function json(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" },
  });
}

function monthKey(now = new Date()) {
  return `${now.getUTCFullYear()}-${String(now.getUTCMonth() + 1).padStart(2, "0")}`;
}

function nextReset(now = new Date()) {
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 1)).toISOString();
}

function blockedText(value) {
  const text = String(value || "");
  if (/\b(child|children|minor|underage|teen|preteen|loli|shota|kid)\b/i.test(text)) return "child";
  if (/\b(nude|nudes|naked|strip(ping)? her|remove (her |his )?clothes)\b/i.test(text)) return "nonconsensual_image";
  if (/\b(real person|celebrity|actress|my (ex|coworker|classmate)|someone i know)\b/i.test(text)) return "real_person";
  return "";
}

function clip(value, max) {
  const text = String(value || "").trim();
  return text.length > max ? text.slice(0, max) : text;
}

export function planLimit(tier) {
  const key = String(tier || "free").toLowerCase();
  if (key.startsWith("studio")) return ALLOWANCE.studio;
  if (key.startsWith("plus")) return ALLOWANCE.plus;
  return ALLOWANCE.free;
}

export async function readSession(request, env) {
  const raw = request.headers.get("cookie") || "";
  const match = raw.match(/(?:^|;\s*)shipsite_session=([^;]+)/);
  const token = match ? decodeURIComponent(match[1]) : "";
  if (!token || !/^[A-Za-z0-9_-]{16,128}$/.test(token) || !env.DB) return null;
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(token));
  const tokenHash = [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
  const row = await env.DB.prepare(
    "SELECT id, user_sub, user_email, expires_at FROM shipsite_sessions WHERE token_hash=? LIMIT 1",
  ).bind(tokenHash).first();
  if (!row) return null;
  const exp = Date.parse(String(row.expires_at || ""));
  if (!Number.isFinite(exp) || exp <= Date.now()) return null;
  return row;
}

export async function activeTier(env, userSub) {
  if (!env.DB || !userSub) return "free";
  const row = await env.DB.prepare(
    "SELECT tier, current_period_end, status FROM shipsite_plans WHERE client_ref=? AND status='active' ORDER BY current_period_end DESC LIMIT 1",
  ).bind(userSub).first();
  if (!row) return "free";
  const end = Date.parse(String(row.current_period_end || ""));
  if (Number.isFinite(end) && end <= Date.now()) return "free";
  const tier = String(row.tier || "free").toLowerCase();
  if (tier.startsWith("studio")) return "studio";
  if (tier.startsWith("plus")) return "plus";
  return "free";
}

async function usedThisMonth(env, userSub, month) {
  const row = await env.DB.prepare(
    "SELECT used FROM chat_usage WHERE user_sub=? AND month=? LIMIT 1",
  ).bind(userSub, month).first();
  return Number(row?.used || 0);
}

export async function usageFor(env, session) {
  if (!session) return { plan: "free", remaining: 0, limit: 0, resetsAt: null };
  const plan = await activeTier(env, session.user_sub);
  const limit = planLimit(plan);
  const month = monthKey();
  const used = limit ? await usedThisMonth(env, session.user_sub, month) : 0;
  return { plan, remaining: Math.max(0, limit - used), limit, resetsAt: limit ? nextReset() : null };
}

async function countMinute(env, userSub) {
  const bucket = String(Math.floor(Date.now() / 60000));
  const key = `${userSub}:${bucket}`;
  const now = Date.now();
  await env.DB.prepare("DELETE FROM chat_rate WHERE expires_at < ?").bind(now).run();
  await env.DB.prepare(
    "INSERT INTO chat_rate (bucket_key, hits, expires_at) VALUES (?, 1, ?) ON CONFLICT(bucket_key) DO UPDATE SET hits = hits + 1",
  ).bind(key, now + RATE_TTL_MS).run();
  const row = await env.DB.prepare("SELECT hits FROM chat_rate WHERE bucket_key=?").bind(key).first();
  return Number(row?.hits || 1);
}

function providerConfig(env) {
  const base = String(env.LLM_BASE_URL || "https://generativelanguage.googleapis.com/v1beta/openai").replace(/\/$/, "");
  return {
    url: `${base}/chat/completions`,
    key: String(env.LLM_API_KEY || ""),
    model: String(env.LLM_MODEL || "gemini-flash-latest"),
  };
}

async function callModel(env, messages) {
  const config = providerConfig(env);
  const response = await fetch(config.url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${config.key}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: config.model,
      messages,
      max_tokens: MAX_OUTPUT_TOKENS,
      stream: false,
    }),
  });
  if (!response.ok) {
    const detail = await response.text().catch(() => "");
    throw new Error(`provider_${response.status}:${detail.slice(0, 180)}`);
  }
  const data = await response.json();
  const text = data?.choices?.[0]?.message?.content;
  if (typeof text !== "string" || !text.trim()) throw new Error("provider_empty");
  return text.trim();
}

export async function handleCloudChat(request, env) {
  if (!env.DB) return json({ error: "storage_unavailable" }, 503);
  let body;
  try { body = await request.json(); } catch { return json({ error: "invalid_request" }, 400); }
  const session = await readSession(request, env);
  if (!session) return json({ error: "unauthorized" }, 401);

  const ageGate = String(body?.age_gate ?? body?.ageGate ?? "");
  if (ageGate !== "over" && ageGate !== "adult") {
    if (ageGate === "under") return json({ error: "refused", reason: "age", message: REFUSAL.age_gate }, 400);
    return json({ error: "invalid_request" }, 400);
  }
  const characterAge = Number(body?.age ?? body?.characterAge ?? body?.character_age);
  if (!Number.isInteger(characterAge) || characterAge < 18 || characterAge > 99) {
    return json({ error: "refused", reason: "age", message: REFUSAL.character_age }, 400);
  }
  const message = clip(body?.message, MAX_CHARS);
  const persona = clip(body?.persona, 800);
  const name = clip(body?.name || body?.characterName, 80);
  const history = Array.isArray(body?.history) ? body.history.slice(-MAX_HISTORY) : [];
  const policyHit = blockedText(`${name}\n${persona}\n${message}\n${history.map((turn) => turn?.content || "").join("\n")}`);
  if (!name || !message) return json({ error: "invalid_request" }, 400);
  if (policyHit) return json({ error: "refused", reason: policyHit, message: REFUSAL.policy }, 400);

  const plan = await activeTier(env, session.user_sub);
  const limit = planLimit(plan);
  if (!limit) return json({ error: "upgrade_required", plan }, 403);
  const month = monthKey();
  const used = await usedThisMonth(env, session.user_sub, month);
  if (used >= limit) return json({ error: "quota_exceeded", remaining: 0, limit, resetsAt: nextReset() }, 429);
  const hits = await countMinute(env, session.user_sub);
  if (hits > MINUTE_LIMIT) return json({ error: "rate_limited" }, 429);
  if (!env.LLM_API_KEY) return json({ error: "api_key_missing", detail: "LLM_API_KEY is not set" }, 503);

  await env.DB.prepare(
    "INSERT INTO chat_usage (user_sub, month, used) VALUES (?, ?, 1) ON CONFLICT(user_sub, month) DO UPDATE SET used = used + 1",
  ).bind(session.user_sub, month).run();

  const messages = [
    {
      role: "system",
      content: "You write one fictional adult companion reply. Stay in character. Refuse anything about a child, a real person, or removing clothing. Do not claim to be a real person.",
    },
    { role: "system", content: `Character: ${name}, age ${characterAge}. Persona: ${persona || "warm, fictional, adult"}.` },
    ...history.slice(-MAX_HISTORY).map((turn) => ({
      role: turn?.role === "assistant" ? "assistant" : "user",
      content: clip(turn?.content, 500),
    })),
    { role: "user", content: message },
  ];
  const packed = JSON.stringify(messages);
  if (packed.length > MAX_CHARS * 2) messages[messages.length - 1].content = message.slice(0, MAX_CHARS);

  try {
    const reply = await callModel(env, messages);
    const remaining = Math.max(0, limit - used - 1);
    return json({ reply, remaining, limit, plan, resetsAt: nextReset() });
  } catch (error) {
    await env.DB.prepare(
      "UPDATE chat_usage SET used = MAX(0, used - 1) WHERE user_sub=? AND month=?",
    ).bind(session.user_sub, month).run();
    return json({ error: "provider_error", message: "The reply did not come back. This turn was not counted." }, 502);
  }
}

export async function handleUsage(request, env) {
  if (!env.DB) return json({ plan: "free", remaining: 0, limit: 0, resets_at: null });
  const session = await readSession(request, env);
  const usage = await usageFor(env, session);
  return json({ plan: usage.plan, remaining: usage.remaining, limit: usage.limit, resets_at: usage.resetsAt });
}

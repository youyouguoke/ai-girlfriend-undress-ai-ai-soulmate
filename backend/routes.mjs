// Site API router. Auth is mounted first in worker.mjs; this handles the rest.
import { handleCloudChat, handleUsage } from "./chat.mjs";
import { handleContact } from "./contact.mjs";
import { handlePay } from "./pay.mjs";
import { handleEvents } from "./events.mjs";

function json(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" },
  });
}

export async function handleSiteApi(request, env) {
  const url = new URL(request.url);
  const path = url.pathname.replace(/\/+$/, "") || "/";

  if (path === "/api/chat/cloud") {
    if (request.method !== "POST") return json({ error: "method_not_allowed" }, 405);
    return handleCloudChat(request, env);
  }
  if (path === "/api/usage") {
    if (request.method !== "GET") return json({ error: "method_not_allowed" }, 405);
    return handleUsage(request, env);
  }
  if (path === "/api/_site/contact") {
    if (request.method !== "POST") return json({ error: "method_not_allowed" }, 405);
    return handleContact(request, env);
  }
  if (path === "/api/_site/events") return handleEvents(request, env);
  if (path.startsWith("/api/pay/")) return handlePay(request, env, path);

  // Broker unbound: keep sign-in routes answering so the header does not 404.
  if (path === "/api/auth/me") return json({ signedIn: false });
  if (path === "/api/auth/logout") return json({ ok: true });
  if (path === "/api/auth/config") return json({ google: false, enabled: false });

  return null;
}

// Payments stay off until the owner connects a provider and public sales are on.
// Plan limits still answer so a signed-in probe can read free vs paid allowances.

const PLANS = [
  {
    id: "free",
    name: "Free",
    cloudReplies: 0,
    period: "month",
    features: ["On-device fictional chat", "No account required"],
  },
  {
    id: "plus",
    name: "Plus",
    cloudReplies: 400,
    period: "month",
    features: ["400 cloud replies each UTC month", "Same on-device chat"],
  },
  {
    id: "studio",
    name: "Studio",
    cloudReplies: 1200,
    period: "month",
    features: ["1200 cloud replies each UTC month", "Same on-device chat"],
  },
];

function json(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" },
  });
}

function html(title, message) {
  const body = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title></head><body style="font-family:system-ui,sans-serif;max-width:36rem;margin:4rem auto;padding:0 1.25rem;line-height:1.5"><h1>${title}</h1><p>${message}</p><p><a href="/">Back to the chat</a></p></body></html>`;
  return new Response(body, {
    status: 200,
    headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" },
  });
}

function wantsPage(request) {
  const accept = request.headers.get("accept") || "";
  return accept.includes("text/html") && !accept.includes("application/json");
}

export function salesEnabled(env) {
  return Boolean(env.PAYMENT_SECRET_KEY || env.PAYMENT_TEST_SECRET_KEY);
}

export async function handlePay(request, env, path) {
  if (path === "/api/pay/status" && request.method === "GET") {
    return json({
      keysBound: false,
      mode: "setup",
      ready: false,
      project: env.SHIPSITE_PROJECT_ID || "",
      products: [],
      publicSales: false,
    });
  }
  if (path === "/api/pay/plan" && request.method === "GET") {
    return json({
      plans: PLANS,
      publicSales: false,
      project: env.SHIPSITE_PROJECT_ID || "",
    });
  }
  if (path === "/api/pay/checkout" || path === "/api/pay/portal") {
    if (wantsPage(request)) {
      return html("Checkout is not open", "Paid plans are not on sale yet. The on-device chat still works without an account.");
    }
    return json({ error: "checkout_unavailable" }, 503);
  }
  if (path === "/api/pay/return") {
    return html("Payment not completed", "No payment was recorded. The on-device chat is still available.");
  }
  if (path === "/api/pay/webhook" && request.method === "POST") {
    return json({ received: true, ignored: true });
  }
  return json({ error: "not_found" }, 404);
}

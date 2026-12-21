/**
 * ABBY helper proxy (Cloudflare Worker).
 *
 * The concept stores on GitHub Pages are static, so they cannot hold an API
 * key. They POST chat messages here; this Worker adds the OpenRouter key
 * (a Worker secret, never in the repo) and always uses the same free model.
 *
 *   POST /   { messages: [...], tools?: [...] }   →   { message: { content, tool_calls? } }
 *
 * Secrets / vars (see wrangler.toml):
 *   OPENROUTER_API_KEY  secret: `npx wrangler secret put OPENROUTER_API_KEY`
 *   ALLOWED_ORIGINS     comma-separated sites allowed to call this Worker
 *   MODEL               defaults to google/gemma-4-31b-it:free
 */
const LIMITS = { messages: 40, chars: 80_000, tools: 16, maxTokens: 700 };

export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin") || "";
    const allowed = (env.ALLOWED_ORIGINS || "").split(",").map((s) => s.trim()).filter(Boolean);
    if (!allowed.includes(origin)) return json({ error: { code: 403, message: "Origin not allowed" } }, 403);
    const cors = {
      "Access-Control-Allow-Origin": origin,
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
      "Access-Control-Max-Age": "86400",
      Vary: "Origin",
    };
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
    if (request.method !== "POST") return json({ error: { code: 405, message: "Use POST" } }, 405, cors);
    if (!env.OPENROUTER_API_KEY) return json({ error: { code: 500, message: "OPENROUTER_API_KEY is not set" } }, 500, cors);

    let body;
    try { body = await request.json(); } catch { return json({ error: { code: 400, message: "Body must be JSON" } }, 400, cors); }
    const messages = clean(body && body.messages);
    if (!messages) return json({ error: { code: 400, message: "messages must be a non-empty array within the size limits" } }, 400, cors);
    const tools = Array.isArray(body.tools) ? body.tools.slice(0, LIMITS.tools) : undefined;

    const upstream = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${env.OPENROUTER_API_KEY}`,
        "Content-Type": "application/json",
        "HTTP-Referer": origin,
        "X-Title": "ABBY shopping helper",
      },
      body: JSON.stringify({
        model: env.MODEL || "google/gemma-4-31b-it:free",
        messages,
        ...(tools && tools.length ? { tools } : {}),
        max_tokens: LIMITS.maxTokens,
        temperature: 0.4,
      }),
    });
    const data = await upstream.json().catch(() => null);
    if (!upstream.ok || !data || data.error) {
      const status = upstream.ok ? 502 : upstream.status;
      return json({ error: { code: status, message: (data && data.error && data.error.message) || "Upstream error" } }, status, cors);
    }
    const msg = (data.choices && data.choices[0] && data.choices[0].message) || {};
    return json({ message: { content: msg.content || "", tool_calls: msg.tool_calls || undefined } }, 200, cors);
  },
};

/** Keep only the fields chat completions needs, and enforce the size limits. */
function clean(list) {
  if (!Array.isArray(list) || !list.length || list.length > LIMITS.messages) return null;
  let chars = 0;
  const out = [];
  for (const m of list) {
    if (!m || !["system", "user", "assistant", "tool"].includes(m.role)) return null;
    const content = typeof m.content === "string" ? m.content : "";
    chars += content.length;
    const item = { role: m.role, content };
    if (m.role === "assistant" && Array.isArray(m.tool_calls)) item.tool_calls = m.tool_calls;
    if (m.role === "tool") item.tool_call_id = String(m.tool_call_id || "");
    out.push(item);
  }
  return chars > LIMITS.chars ? null : out;
}

function json(obj, status = 200, headers = {}) {
  return new Response(JSON.stringify(obj), { status, headers: { "Content-Type": "application/json", ...headers } });
}

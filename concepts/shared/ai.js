/* Live answers for the ABBY concept stores outside Claude.
   Inside Claude the stores use Claude directly. Elsewhere, if ENDPOINT is set,
   they call the ABBY helper Worker (workers/ask-abby), which adds the
   OpenRouter key and asks Gemma 4 31B. If ENDPOINT is empty or the call fails,
   each store falls back to its own scripted answers.

   window.abbyAI.sample(input, { tools, signal, onText }) matches the
   interface the stores already use: tools are { name, description,
   inputSchema, execute }, and it resolves to { text }. */
(function () {
  // Set this to your deployed Worker URL, e.g. "https://abby-ask.<you>.workers.dev".
  const ENDPOINT = "";

  function messages(input) {
    if (typeof input === "string") return [{ role: "user", content: input }];
    return input.map((m) => ({ role: m.role, content: typeof m.content === "string" ? m.content : JSON.stringify(m.content) }));
  }

  async function sample(input, opts = {}) {
    const tools = opts.tools || [];
    const byName = Object.fromEntries(tools.map((t) => [t.name, t]));
    const spec = tools.map((t) => ({
      type: "function",
      function: { name: t.name, description: t.description, parameters: t.inputSchema || { type: "object", properties: {} } },
    }));
    const msgs = messages(input);
    for (let round = 0; round < 5; round++) {
      const res = await fetch(ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: msgs, tools: spec.length ? spec : undefined }),
        signal: opts.signal,
      });
      if (!res.ok) {
        const err = new Error("Helper unavailable (" + res.status + ")");
        if (res.status === 429) err.code = "rate_limited";
        throw err;
      }
      const { message } = await res.json();
      const calls = (message && message.tool_calls) || [];
      if (!calls.length) {
        const text = (message && message.content) || "";
        if (opts.onText) opts.onText({ text });
        return { text };
      }
      msgs.push({ role: "assistant", content: message.content || "", tool_calls: calls });
      for (const c of calls) {
        let out;
        try {
          const tool = byName[c.function && c.function.name];
          if (!tool) throw new Error("Unknown tool");
          out = await tool.execute(JSON.parse((c.function && c.function.arguments) || "{}"));
        } catch (e) {
          out = { error: String((e && e.message) || e) };
        }
        msgs.push({ role: "tool", tool_call_id: c.id, content: JSON.stringify(out === undefined ? {} : out) });
      }
    }
    return { text: "" };
  }

  window.abbyAI = { sample: ENDPOINT ? sample : null };
})();

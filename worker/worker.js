const APP_VERSION = "80";
const DEFAULT_MODEL = "gpt-4.1-mini";

function json(data, status = 200, headers = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      ...headers
    }
  });
}

function corsHeaders(request, env) {
  const origin = request.headers.get("Origin") || "";
  const configured = (env.APP_ORIGIN || "").split(",").map(x => x.trim()).filter(Boolean);
  const allowed = configured.length ? configured : ["https://road-manager-pro.pages.dev"];
  const valid = !origin || allowed.includes(origin) || origin.endsWith(".pages.dev");
  return {
    "Access-Control-Allow-Origin": valid ? (origin || "*") : "null",
    "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization",
    "Access-Control-Max-Age": "86400",
    "Vary": "Origin"
  };
}

function randomToken() {
  const bytes = crypto.getRandomValues(new Uint8Array(32));
  return Array.from(bytes, b => b.toString(16).padStart(2, "0")).join("");
}

async function hashToken(token) {
  const digest = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(token)
  );
  return Array.from(new Uint8Array(digest), b => b.toString(16).padStart(2, "0")).join("");
}

async function getSession(request, env) {
  const auth = request.headers.get("Authorization") || "";
  const token = auth.startsWith("Bearer ") ? auth.slice(7) : "";
  if (!token) return null;

  const tokenHash = await hashToken(token);
  return env.DB.prepare(`
    SELECT user_id, token_hash
    FROM road_sessions
    WHERE token_hash = ?
      AND revoked_at IS NULL
      AND expires_at > datetime('now')
    LIMIT 1
  `).bind(tokenHash).first();
}

async function createSession(env) {
  const token = randomToken();
  const tokenHash = await hashToken(token);
  const userId = crypto.randomUUID();

  await env.DB.prepare(`
    INSERT INTO road_sessions (user_id, token_hash, expires_at)
    VALUES (?, ?, datetime('now', '+30 days'))
  `).bind(userId, tokenHash).run();

  return { access_token: token, user_id: userId, expires_in: 2592000 };
}

async function handleAI(request, env) {
  if (!env.OPENAI_API_KEY) {
    return json({ success: false, error: "OPENAI_API_KEY is not configured" }, 503);
  }

  const session = await getSession(request, env);
  if (!session) {
    return json({ success: false, error: "Valid session required" }, 401);
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return json({ success: false, error: "Invalid JSON body" }, 400);
  }

  const message = String(body.message || "").trim();
  if (!message) return json({ success: false, error: "Message is required" }, 400);
  if (message.length > 12000) return json({ success: false, error: "Message is too long" }, 413);

  const input = [];
  const history = Array.isArray(body.history) ? body.history.slice(-10) : [];
  for (const item of history) {
    if (item && ["user", "assistant"].includes(item.role) && typeof item.content === "string") {
      input.push({ role: item.role, content: item.content.slice(0, 4000) });
    }
  }
  input.push({ role: "user", content: message });

  const aiResponse = await fetch("https://api.openai.com/v1/responses", {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${env.OPENAI_API_KEY}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      model: env.OPENAI_MODEL || DEFAULT_MODEL,
      instructions: `أنت ROAD AI، مساعد هندسي متخصص في هندسة الطرق والكباري.
أجب بالعربية ما لم يطلب المستخدم لغة أخرى.
ساعد في حصر كميات الطرق والأسفلت والخرسانة والبلدورات والإنترلوك والسن والتربة،
وأعمال المساحة والاختبارات المعملية ومنها Sand Cone وضبط الجودة والاستلام وBOQ
والمستخلصات والمعدات وإدارة المشروعات.
اشرح المعادلات وخطوات الحل والوحدات. لا تخترع نتائج اختبارات أو مواصفات أو بيانات.
إذا كانت البيانات ناقصة فاطلبها، واذكر الافتراضات بوضوح.
لا تقدم الحسابات باعتبارها اعتماداً هندسياً نهائياً.`,
      input,
      store: false
    })
  });

  if (!aiResponse.ok) {
    return json({
      success: false,
      error: "AI provider request failed",
      provider_status: aiResponse.status
    }, 502);
  }

  const result = await aiResponse.json();
  const answer = (result.output || [])
    .flatMap(item => item.content || [])
    .filter(item => item.type === "output_text")
    .map(item => item.text)
    .join("\n");

  if (!answer) return json({ success: false, error: "No AI response received" }, 502);
  return json({ success: true, answer, model: env.OPENAI_MODEL || DEFAULT_MODEL });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const headers = corsHeaders(request, env);

    try {
      if (request.method === "OPTIONS") return new Response(null, { headers });

      if (url.pathname === "/health" && request.method === "GET") {
        return json({
          success: true,
          service: "ROAD MANAGER PRO API",
          status: "online",
          version: APP_VERSION
        }, 200, headers);
      }

      if (url.pathname === "/db-check" && request.method === "GET") {
        const result = await env.DB.prepare(
          "SELECT name FROM sqlite_master WHERE type='table' ORDER BY name"
        ).all();
        return json({ success: true, database: "connected", tables: result.results }, 200, headers);
      }

      if (url.pathname === "/api/session" && request.method === "POST") {
        return json({ success: true, ...(await createSession(env)) }, 200, headers);
      }

      if (url.pathname === "/api/ai/chat" && request.method === "POST") {
        const response = await handleAI(request, env);
        const data = await response.json();
        return json(data, response.status, headers);
      }

      if (url.pathname === "/api/data" && request.method === "GET") {
        const session = await getSession(request, env);
        if (!session) return json({ success: false, error: "Unauthorized" }, 401, headers);

        const row = await env.DB.prepare(
          "SELECT data, updated_at FROM road_session_data WHERE user_id = ?"
        ).bind(session.user_id).first();

        let data = {};
        if (row?.data) {
          try { data = JSON.parse(row.data); } catch { data = {}; }
        }
        return json({ success: true, data, updated_at: row?.updated_at || null }, 200, headers);
      }

      if (url.pathname === "/api/data" && request.method === "PUT") {
        const session = await getSession(request, env);
        if (!session) return json({ success: false, error: "Unauthorized" }, 401, headers);

        let body;
        try { body = await request.json(); }
        catch { return json({ success: false, error: "Invalid JSON body" }, 400, headers); }

        const data = JSON.stringify(body.data ?? {});
        if (data.length > 500000) return json({ success: false, error: "Data too large" }, 413, headers);

        await env.DB.prepare(`
          INSERT INTO road_session_data (user_id, data, updated_at)
          VALUES (?, ?, datetime('now'))
          ON CONFLICT(user_id) DO UPDATE SET
            data = excluded.data,
            updated_at = datetime('now')
        `).bind(session.user_id, data).run();

        return json({ success: true, saved: true }, 200, headers);
      }

      if (url.pathname === "/api/session" && request.method === "DELETE") {
        const session = await getSession(request, env);
        if (!session) return json({ success: false, error: "Unauthorized" }, 401, headers);

        await env.DB.prepare(
          "UPDATE road_sessions SET revoked_at = datetime('now') WHERE token_hash = ?"
        ).bind(session.token_hash).run();

        return json({ success: true, revoked: true }, 200, headers);
      }

      return json({
        success: true,
        service: "ROAD MANAGER PRO API",
        version: APP_VERSION,
        endpoints: ["/health", "/db-check", "/api/session", "/api/ai/chat", "/api/data"]
      }, 200, headers);
    } catch {
      return json({ success: false, error: "Internal server error" }, 500, headers);
    }
  }
};

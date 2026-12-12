import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.45.4';

const allowedOrigins = (Deno.env.get('ALLOWED_ORIGINS') || '')
  .split(',').map((v) => v.trim()).filter(Boolean);
const corsFor = (origin: string | null) => {
  const allowed = Boolean(origin && allowedOrigins.includes(origin));
  return {
    'Access-Control-Allow-Origin': allowed ? origin! : 'null',
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Vary': 'Origin',
  };
};
const json = (body: unknown, status = 200, origin: string | null = null) => new Response(JSON.stringify(body), {
  status, headers: { ...corsFor(origin), 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
});

Deno.serve(async (req) => {
  const origin = req.headers.get('Origin');
  const cors = corsFor(origin);
  if (!origin || !allowedOrigins.includes(origin)) return new Response('Origin not allowed', { status: 403, headers: cors });
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  if (req.method !== 'POST') return json({ error: 'Method not allowed' }, 405, origin);

  const supabaseUrl = Deno.env.get('SUPABASE_URL');
  const anonKey = Deno.env.get('SUPABASE_ANON_KEY');
  const openaiKey = Deno.env.get('OPENAI_API_KEY');
  const model = Deno.env.get('OPENAI_MODEL') || 'gpt-4o-mini';
  if (!supabaseUrl || !anonKey || !openaiKey) return json({ error: 'AI service is not configured.' }, 503, origin);

  const authorization = req.headers.get('Authorization');
  if (!authorization?.startsWith('Bearer ')) return json({ error: 'Authentication required.' }, 401, origin);

  // Validate the caller's Supabase session; never trust a user ID supplied in the request body.
  const supabase = createClient(supabaseUrl, anonKey, {
    global: { headers: { Authorization: authorization } },
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data: userData, error: userError } = await supabase.auth.getUser();
  if (userError || !userData.user) return json({ error: 'Your session is invalid or expired.' }, 401, origin);

  let body: any;
  try {
    const rawBody = await req.text();
    if (new TextEncoder().encode(rawBody).byteLength > 64_000) return json({ error: 'Request is too large.' }, 413, origin);
    body = JSON.parse(rawBody);
  } catch { return json({ error: 'Invalid JSON body.' }, 400, origin); }
  const incoming = Array.isArray(body?.messages) ? body.messages.slice(-10) : [];
  const messages = incoming
    .filter((m: any) => ['user', 'assistant'].includes(m?.role) && typeof m?.content === 'string')
    .map((m: any) => ({ role: m.role, content: m.content.slice(0, 4000) }));
  if (!messages.length || messages[messages.length - 1].role !== 'user') {
    return json({ error: 'Send a valid engineering question.' }, 400, origin);
  }
  const libraryRaw = body?.library_context;
  const library = typeof libraryRaw === 'string'
    ? libraryRaw.slice(0, 5000)
    : Array.isArray(libraryRaw) ? JSON.stringify(libraryRaw).slice(0, 5000) : '';
  const system = `أنت مساعد هندسي متخصص في هندسة الطرق والتنفيذ في الموقع، وتجيب بالعربية الواضحة ما لم يطلب المستخدم لغة أخرى.
قدّم خطوات عملية، المعادلات والوحدات والافتراضات عند الحاجة، وميّز بين المعلومة العامة ومتطلبات مواصفات المشروع.
لا تختلق نتائج اختبارات أو حدود قبول أو نصوص مواصفات. إذا كانت القيمة تعتمد على كود أو عقد أو جهة مالكة، اطلب الرجوع إلى المستند المعتمد واذكر أن المرجع غير متاح.
لا تعتمد تصميمًا إنشائيًا أو قرار استلام نهائيًا. نبه المستخدم لمراجعة المهندس المسؤول عند القرارات المؤثرة على السلامة.
${library ? `\nسياق مكتبة التطبيق (معلومات مساعدة وليست مواصفات ملزمة):\n${library}` : ''}`;
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 45_000);
    let response: Response;
    try {
      response = await fetch('https://api.openai.com/v1/chat/completions', {
      signal: controller.signal,
      method: 'POST',
      headers: { Authorization: `Bearer ${openaiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model,
        messages: [{ role: 'system', content: system }, ...messages],
        temperature: 0.25,
        max_tokens: 1400,
      }),
      });
    } finally {
      clearTimeout(timeout);
    }
    const result = await response.json().catch(() => ({}));
    if (!response.ok) {
      const message = result?.error?.message || `AI provider returned HTTP ${response.status}`;
      return json({ error: message }, response.status === 429 ? 429 : 502, origin);
    }
    const answer = String(result?.choices?.[0]?.message?.content || '').trim();
    if (!answer) return json({ error: 'The AI provider returned an empty response.' }, 502, origin);
    return json({ answer, sources: [] }, 200, origin);
  } catch (error) {
    if (error instanceof Error && error.name === 'AbortError') return json({ error: 'انتهت مهلة طلب المساعد. حاول مرة أخرى.' }, 504, origin);
    return json({ error: 'Could not reach the AI provider. Please try again.' }, 502, origin);
  }
});

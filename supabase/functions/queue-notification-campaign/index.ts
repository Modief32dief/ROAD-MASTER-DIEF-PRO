import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.45.4';

const allowedOrigins = (Deno.env.get('ALLOWED_ORIGINS') || '')
  .split(',').map(v => v.trim()).filter(Boolean);
const corsHeaders = (origin: string) => ({
  'Access-Control-Allow-Origin': origin,
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Max-Age': '86400',
  'Vary': 'Origin',
});
const reply = (body: unknown, status: number, origin: string) => new Response(JSON.stringify(body), {
  status,
  headers: { ...corsHeaders(origin), 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' },
});

Deno.serve(async req => {
  const origin = req.headers.get('Origin') || '';
  if (!origin || !allowedOrigins.includes(origin)) return new Response('Origin not allowed', { status: 403 });
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders(origin) });
  if (req.method !== 'POST') return reply({ error: 'Method not allowed.' }, 405, origin);

  const contentLength = Number(req.headers.get('Content-Length') || 0);
  if (contentLength > 8192) return reply({ error: 'Request too large.' }, 413, origin);

  const url = Deno.env.get('SUPABASE_URL');
  const anon = Deno.env.get('SUPABASE_ANON_KEY');
  const authorization = req.headers.get('Authorization');
  if (!url || !anon) return reply({ error: 'Server is not configured.' }, 503, origin);
  if (!authorization?.startsWith('Bearer ')) return reply({ error: 'Authentication required.' }, 401, origin);

  const caller = createClient(url, anon, {
    global: { headers: { Authorization: authorization } },
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data: authData, error: authError } = await caller.auth.getUser();
  if (authError || !authData.user) return reply({ error: 'Invalid or expired session.' }, 401, origin);

  let input: Record<string, unknown>;
  try {
    const raw = await req.text();
    if (raw.length > 8192) return reply({ error: 'Request too large.' }, 413, origin);
    input = JSON.parse(raw);
  } catch {
    return reply({ error: 'Invalid JSON.' }, 400, origin);
  }
  const title = typeof input.title === 'string' ? input.title.trim() : '';
  const body = typeof input.body === 'string' ? input.body.trim() : '';
  const audience = input.audience;
  const priority = input.priority;
  if (!title || title.length > 100 || !body || body.length > 500
      || !['all', 'engineers', 'site', 'lab'].includes(String(audience))
      || !['low', 'normal', 'high'].includes(String(priority))) {
    return reply({ error: 'Invalid campaign fields.' }, 400, origin);
  }

  // Authorization, validation, per-admin rate limits and insert are atomic in PostgreSQL.
  const { data, error } = await caller.rpc('enqueue_notification_campaign', {
    p_title: title,
    p_body: body,
    p_audience: audience,
    p_priority: priority,
  });
  if (error) {
    const status = error.code === '42501' ? 403 : error.code === '28000' ? 401
      : error.code === '54000' ? 429 : error.code === '22023' ? 400 : 500;
    return reply({ error: status === 500 ? 'Could not queue campaign.' : error.message }, status, origin);
  }
  const campaign = Array.isArray(data) ? data[0] : data;
  if (!campaign) return reply({ error: 'Campaign was not created.' }, 500, origin);
  return reply({ success: true, delivery: 'queued-not-sent', campaign }, 200, origin);
});

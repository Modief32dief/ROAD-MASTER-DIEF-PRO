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
  const url = Deno.env.get('SUPABASE_URL');
  const anon = Deno.env.get('SUPABASE_ANON_KEY');
  const service = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  const authorization = req.headers.get('Authorization');
  if (!url || !anon || !service) return json({ error: 'Account service is not configured.' }, 503, origin);
  if (!authorization?.startsWith('Bearer ')) return json({ error: 'Authentication required.' }, 401, origin);

  const caller = createClient(url, anon, {
    global: { headers: { Authorization: authorization } },
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data, error } = await caller.auth.getUser();
  if (error || !data.user) return json({ error: 'Your session is invalid or expired.' }, 401, origin);

  const admin = createClient(url, service, { auth: { persistSession: false, autoRefreshToken: false } });
  const { error: deleteError } = await admin.auth.admin.deleteUser(data.user.id);
  if (deleteError) return json({ error: 'Could not delete the account. Please contact support.' }, 500, origin);
  return json({ success: true }, 200, origin);
});

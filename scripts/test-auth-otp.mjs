import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const source = fs.readFileSync('supabase-rest-fallback.js', 'utf8');
const app = fs.readFileSync('app.js', 'utf8');
const html = fs.readFileSync('index.html', 'utf8');
const storage = new Map();
const calls = [];
const session = {
  access_token: 'test-access-token',
  refresh_token: 'test-refresh-token',
  expires_in: 3600,
  user: { id: 'test-user' }
};

const browser = {
  localStorage: {
    getItem: (key) => storage.get(key) ?? null,
    setItem: (key, value) => storage.set(key, value),
    removeItem: (key) => storage.delete(key)
  },
  fetch: async (url, init) => {
    const body = init.body ? JSON.parse(init.body) : null;
    calls.push({ url: String(url), body });
    let response = {};
    if (String(url).endsWith('/auth/v1/signup')) response = { user: { id: 'new-user' } };
    else if (String(url).endsWith('/auth/v1/token?grant_type=password')) response = session;
    else if (String(url).endsWith('/auth/v1/verify')) response = session;
    return { ok: true, status: 200, text: async () => JSON.stringify(response) };
  },
  setTimeout,
  clearTimeout
};

vm.runInNewContext(source, { window: browser, console, Date, JSON, String, Error, Math, URLSearchParams });
const client = browser.supabase.createClient('https://project-ref.supabase.co', 'public-test-key', {
  auth: { persistSession: true }
});

const signup = await client.auth.signUp({ email: 'new@example.com', password: 'a-secure-password' });
assert.equal(signup.error, null);
assert.equal(signup.data.user.id, 'new-user');
assert.equal(signup.data.session, null);
assert.equal(calls.at(-1).url, 'https://project-ref.supabase.co/auth/v1/signup');
assert.equal(calls.at(-1).body.password, 'a-secure-password');

await client.auth.signInWithOtp({ email: 'existing@example.com', options: { shouldCreateUser: true } });
assert.equal(calls.at(-1).url, 'https://project-ref.supabase.co/auth/v1/otp');
assert.equal(calls.at(-1).body.create_user, true);

await client.auth.resend({ type: 'signup', email: 'new@example.com' });
assert.equal(calls.at(-1).url, 'https://project-ref.supabase.co/auth/v1/resend');
assert.deepEqual(calls.at(-1).body, { type: 'signup', email: 'new@example.com' });

await client.auth.verifyOtp({ email: 'new@example.com', token: '012345', type: 'signup' });
assert.equal(calls.at(-1).body.type, 'signup');
await client.auth.verifyOtp({ email: 'existing@example.com', token: '654321', type: 'email' });
assert.equal(calls.at(-1).body.type, 'email');

const passwordLogin = await client.auth.signInWithPassword({
  email: 'existing@example.com',
  password: 'a-secure-password'
});
assert.equal(passwordLogin.error, null);
assert.equal(calls.at(-1).url, 'https://project-ref.supabase.co/auth/v1/token?grant_type=password');
const restored = browser.supabase.createClient('https://project-ref.supabase.co', 'public-test-key');
assert.equal((await restored.auth.getSession()).data.session.access_token, session.access_token);
assert.equal((await restored.auth.signOut({ scope: 'local' })).error, null);
assert.equal((await restored.auth.getSession()).data.session, null);

assert.match(app, /verifyOtp\(\{email,token,type:pendingType\}\)/);
assert.ok(app.includes("if(!/^\\d{6}$/.test(token))"));
assert.ok(html.includes('maxlength="6" pattern="[0-9]{6}"'));
console.log('Email auth tests passed: password signup/login, signup/email OTP types, resend, six-digit validation, and session persistence.');

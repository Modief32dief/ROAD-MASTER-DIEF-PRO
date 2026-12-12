import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';

const source = await readFile('extras.js', 'utf8');
const start = source.indexOf('/* ───────────── Accounts ───────────── */');
const end = source.indexOf('/* ───────────── Wiring ───────────── */');
assert.ok(start >= 0 && end > start, 'Account UI source section must exist');

const elements = new Map();
const el = id => {
  if (!elements.has(id)) elements.set(id, {
    id, value: '', textContent: '', innerHTML: '', hidden: false, disabled: false,
    tagName: /^(au|authCreate)/.test(id) ? 'BUTTON' : 'DIV',
    classList: { toggle() {}, add() {}, remove() {} },
    setAttribute() {}, addEventListener() {}, focus() {}
  });
  return elements.get(id);
};
const storage = new Map();
let session = null;
let now = 1_000_000;
let signupResult = {
  data: { user: { id: 'new-user', email: 'new@example.com', identities: [{}] }, session: null },
  error: null
};
const calls = [];
const toastMessages = [];
const cloudClient = { auth: {
  async signUp(options) { calls.push(['signUp', options]); return signupResult; },
  async signInWithOtp(options) { calls.push(['signInWithOtp', options]); return { error: null }; },
  async resend(options) { calls.push(['resend', options]); return { error: null }; },
  async verifyOtp(options) {
    calls.push(['verifyOtp', options]);
    if (options.token === '000000') return { error: new Error('Token has expired or is invalid') };
    session = { user: { id: 'new-user', email: options.email } };
    return { data: { user: session.user, session }, error: null };
  },
  async getSession() { return { data: { session }, error: null }; }
} };
const context = {
  window: { REP_CONFIG: {} },
  document: {
    body: { appendChild() {} },
    querySelectorAll() { return [...elements.values()].filter(node => node.tagName === 'BUTTON'); }
  },
  cloudClient, el,
  bi: ar => ar,
  escapeHtml: value => String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]),
  toast: message => toastMessages.push(message),
  localStorage: {
    getItem: key => storage.get(key) || null,
    setItem: (key, value) => storage.set(key, value)
  },
  setInterval: () => 1,
  clearInterval() {},
  Date: class extends Date { static now() { return now; } }
};
vm.createContext(context);
vm.runInContext(`${source.slice(start, end)}
globalThis.authTest = {
  renderAuth,
  setUser(user) { authUser = user; },
  setTab(tab) { authTab = tab; },
  getUser() { return authUser; },
  getPendingEmail() { return signupPendingEmail; },
  getResendDeadline() { return signupResendAvailableAt; }
};`, context);

context.authTest.renderAuth();
el('authCreateAccount').onclick();
el('auSignupName').value = 'Test User';
el('auSignupEmail').value = 'new@example.com';
el('auSignupPassword').value = 'correct-horse-42';
el('auSignupPasswordConfirm').value = 'correct-horse-42';
await el('auCreateAccount').onclick();
assert.equal(calls[0][0], 'signUp');
assert.equal(calls[0][1].email, 'new@example.com');
assert.deepEqual(JSON.parse(JSON.stringify(calls[0][1].options.data)), { full_name: 'Test User' });
assert.equal(context.authTest.getPendingEmail(), 'new@example.com');
assert.ok(context.authTest.getResendDeadline() - now >= 60_000, 'Resend must have a 60-second cooldown');
assert.match(el('authBody').innerHTML, /auSignupCode/);

el('auSignupCode').value = '000000';
await el('auVerifySignup').onclick();
assert.equal(calls.at(-1)[1].type, 'signup');
assert.match(el('authMsg').textContent, /انتهت صلاحية الرمز/);

now += 60_001;
await el('auResend').onclick();
assert.equal(calls.at(-1)[0], 'resend');
assert.deepEqual(JSON.parse(JSON.stringify(calls.at(-1)[1])), { type: 'signup', email: 'new@example.com' });
assert.ok(context.authTest.getResendDeadline() > now);

el('auSignupCode').value = '123456';
await el('auVerifySignup').onclick();
assert.equal(context.authTest.getUser().email, 'new@example.com');
assert.equal(context.authTest.getPendingEmail(), '');
assert.ok(toastMessages.some(message => /تم تأكيد البريد/.test(message)));

signupResult = { data: { user: { id: 'existing', identities: [] }, session: null }, error: null };
context.authTest.setUser(null);
context.authTest.renderAuth();
el('authCreateAccount').onclick();
el('auSignupEmail').value = 'existing@example.com';
el('auSignupPassword').value = 'correct-horse-42';
el('auSignupPasswordConfirm').value = 'correct-horse-42';
await el('auCreateAccount').onclick();
assert.match(el('authMsg').textContent, /مسجل بالفعل/);

session = null;
context.authTest.setUser(null);
context.authTest.setTab('signin');
context.authTest.renderAuth();
el('auEmail').value = 'login@example.com';
await el('auSend').onclick();
assert.equal(calls.at(-1)[0], 'signInWithOtp');
el('auCode').value = '123456';
await el('auVerify').onclick();
assert.equal(calls.at(-1)[1].type, 'email', 'Existing OTP login must keep its email verification type');

const fallback = await readFile('supabase-rest-fallback.js', 'utf8');
assert.match(fallback, /\/auth\/v1\/signup/);
assert.match(fallback, /\/auth\/v1\/resend/);
const setup = await readFile('EMAIL_OTP_SETUP_AR.md', 'utf8');
assert.match(setup, /Confirm signup[\s\S]*?\{\{ \.Token \}\}/);
console.log('V80 auth tests passed: signup OTP, signup verification, cooldown/resend, duplicate registration, expiry messaging, and existing OTP login.');

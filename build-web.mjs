import { mkdir, copyFile, readFile, writeFile, readdir, rm, cp } from 'node:fs/promises';
import { existsSync } from 'node:fs';

const required = ['index.html','style.css','enhancements.css','enhancements.js','v42-improvements.css','v42-improvements.js','v43-shapes.css','v43-shapes.js','app.js','extras.js','modules.js','azkar.js','i18n.js','road-design.js','manifest.webmanifest','icon.svg','sw.js','admob.bundle.js','supabase-loader.js','supabase-rest-fallback.js','intelligence-center.js','field-suite.js','productivity.js','productivity.css','commercial-pro.js','commercial-pro.css','project-controls-pro.js','project-controls-pro.css','command-center.js','command-center.css','governance-pro.js','governance-pro.css','engineering-inspector.js','engineering-inspector.css','field-engineering-pro.js','field-engineering-pro.css','lab-quality-v58.js','lab-quality-v58.css','road-platform-v69.js','road-platform-v69.css','road-platform-v70.js','road-platform-v70.css','road-platform-v71.js','road-platform-v71.css','road-platform-v72.js','road-platform-v72.css','road-platform-v73.js','road-platform-v73.css','notifications-v59.js','notifications-v59.css','admin-campaigns-v63.js','admin-campaigns-v63.css','notifications-native.bundle.js','usability-ar.js','usability-ar.css','ux-speed.js','ux-speed.css','v77-ux.js','v77-ux.css','v79-refresh.css',
  'icon-192.png','icon-512.png','icon-maskable-512.png','apple-touch-icon.png','app-ads.txt','supabase.bundle.js','_redirects','_headers'];
const optional = [];

const cfg = JSON.parse(await readFile('app-config.json', 'utf8'));
// GitHub Actions secrets override local placeholders at build time. Only the
// public Supabase URL and publishable/anon key are allowed here.
const supabaseUrl = process.env.SUPABASE_URL || cfg.supabaseUrl || '';
const supabaseKey = process.env.SUPABASE_PUBLISHABLE_KEY || process.env.SUPABASE_ANON_KEY || cfg.supabaseKey || '';
// Public app access is always allowed; sign-in remains optional for cloud features.
const requestedAccountGate = false;
const hasSupabase = Boolean(supabaseUrl && supabaseKey);
const strict = process.env.REQUIRE_CONFIG === '1';
const allowUnconfiguredSupabase = process.env.ALLOW_UNCONFIGURED_SUPABASE === '1';
const problems = [];
if (!hasSupabase) {
  const message = 'Cloud login and synchronization require SUPABASE_URL and SUPABASE_PUBLISHABLE_KEY (or SUPABASE_ANON_KEY).';
  if (strict && !allowUnconfiguredSupabase) problems.push(message);
  else console.warn(`WARNING: ${message} Building in local-only mode.`);
}
if (!cfg.supportEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cfg.supportEmail)) problems.push('supportEmail in app-config.json is missing or invalid');
if (supabaseUrl && (!/^https:\/\/[a-z0-9-]{8,}\.supabase\.co$/i.test(supabaseUrl) || /YOUR_|PROJECT_REF|REPLACE/i.test(supabaseUrl))) problems.push('SUPABASE_URL must be a real Supabase project URL (https://<project-ref>.supabase.co)');
if (supabaseKey && (!/^(sb_publishable_[A-Za-z0-9_-]{16,}|eyJ[A-Za-z0-9._-]{30,})$/.test(supabaseKey) || /REPLACE|YOUR_/i.test(supabaseKey))) problems.push('SUPABASE_PUBLISHABLE_KEY (or legacy anon key) is a placeholder or invalid');
// Account sign-in is optional by product design; local use must never be blocked.
for (const p of problems) console.warn('WARNING: ' + p);
if (strict && problems.length) throw new Error('Release build blocked: ' + problems.join('; '));

const emittedConfig = 'window.REP_CONFIG=' + JSON.stringify({
  supabaseUrl: hasSupabase ? supabaseUrl : '',
  supabaseKey: hasSupabase ? supabaseKey : '',
  supportEmail: cfg.supportEmail || '',
  requireAccount: requestedAccountGate
}) + ';\n';
if (/service_role|sb_secret_|sk-[A-Za-z0-9_-]{15,}/i.test(emittedConfig)) throw new Error('A server-side secret was detected in the public runtime config.');

// Bundle Capacitor's native local-notification plugin when dependencies are installed.
// A no-op browser adapter keeps static/web previews buildable without node_modules.
const nativeBundle = 'notifications-native.bundle.js';
if (existsSync('node_modules/.bin/esbuild') && existsSync('node_modules/@capacitor/local-notifications')) {
  const { spawnSync } = await import('node:child_process');
  const result = spawnSync('node_modules/.bin/esbuild', ['notifications-native-entry.js','--bundle','--format=iife','--target=es2020','--outfile='+nativeBundle], { encoding:'utf8' });
  if (result.status !== 0) throw new Error('Native notifications bundle failed: ' + (result.stderr || result.stdout));
} else {
  await writeFile(nativeBundle, 'window.ROAD_PRO_NATIVE_NOTIFICATIONS = null;\n');
  console.warn('WARNING: Capacitor local notifications plugin is not installed; native scheduling will activate after npm install and cap sync.');
}

await mkdir('www', { recursive: true });
for (const entry of await readdir('www')) await rm(`www/${entry}`, { recursive: true, force: true });
for (const file of required) {
  if (!existsSync(file)) throw new Error(`Required build input is missing: ${file}. Run npm install and npm run build first.`);
  await copyFile(file, `www/${file}`);
}
if (existsSync('assets')) await cp('assets', 'www/assets', { recursive: true });
for (const file of optional) {
  if (existsSync(file)) await copyFile(file, `www/${file}`);
  else console.warn(`WARNING: ${file} not found (run npm run build:supabase)`);
}

// Runtime config (public values only: Supabase publishable/anon key is designed to be public).
await writeFile('www/app-config.js', emittedConfig);

// Keep the service-worker cache version aligned with package.json on every release.
const packageMeta = JSON.parse(await readFile('package.json', 'utf8'));
const swSource = await readFile('sw.js', 'utf8');
const cacheVersion = `road-calculator-pro-v${packageMeta.version.replaceAll('.', '-')}`;
const swVersioned = swSource.replace(/const CACHE='[^']+';/, `const CACHE='${cacheVersion}';`);
await writeFile('www/sw.js', swVersioned);

// Privacy policy with the real support email injected.
const policy = (await readFile('privacy-policy.html', 'utf8')).replaceAll('{{SUPPORT_EMAIL}}', cfg.supportEmail || 'support email (not configured)');
await writeFile('www/privacy-policy.html', policy);
// Verify the output directory contains every file referenced by the entry page.
const builtHtml = await readFile('www/index.html', 'utf8');
const localRefs = [...builtHtml.matchAll(/(?:src|href)=['\"]([^'\"]+)['\"]/gi)]
  .map(m => m[1]).filter(ref => !/^(https?:)?\/\//i.test(ref) && !ref.startsWith('#') && !ref.startsWith('data:') && !ref.startsWith('mailto:') && !ref.startsWith('tel:'));
for (const ref of new Set(localRefs)) {
  const clean = decodeURIComponent(ref.split(/[?#]/, 1)[0]).replace(/^\.\//, '');
  if (clean && !existsSync(`www/${clean}`)) throw new Error(`Built output is missing referenced asset: ${ref}`);
}
for (const file of required) {
  if (!existsSync(`www/${file}`)) throw new Error(`Build output is missing required file: www/${file}`);
}
console.log(`Prepared www/ successfully. Verified ${new Set(localRefs).size} local HTML asset references and ${required.length} required build files.`);

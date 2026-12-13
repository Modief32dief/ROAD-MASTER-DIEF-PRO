import { access, readFile, readdir } from 'node:fs/promises';
import path from 'node:path';

const root = path.resolve('www');
const failures = [];
const required = [
  'index.html', 'style.css', 'app.js', 'extras.js', 'modules.js', 'i18n.js',
  'manifest.webmanifest', 'sw.js', 'app-config.js', 'supabase.bundle.js',
  'admob.bundle.js', 'privacy-policy.html', 'icon-192.png', 'icon-512.png'
];
for (const file of required) {
  try { await access(path.join(root, file)); }
  catch { failures.push(`Missing production file: www/${file}`); }
}

try {
  const configText = await readFile(path.join(root, 'app-config.js'), 'utf8');
  if (/service_role|sb_secret_|sk-[A-Za-z0-9_-]{15,}/i.test(configText)) failures.push('Server-side secret detected in public app-config.js.');
  if (/YOUR_|REPLACE_WITH|PROJECT_REF/i.test(configText)) failures.push('Placeholder configuration detected in production app-config.js.');
  const assignment = configText.trim().match(/^window\.REP_CONFIG=(.+);$/);
  if (!assignment) throw new Error('Expected a runtime configuration assignment');
  const { supabaseUrl, supabaseKey, requireAccount } = JSON.parse(assignment[1]);
  if (typeof supabaseUrl !== 'string' || typeof supabaseKey !== 'string' || Boolean(supabaseUrl) !== Boolean(supabaseKey)) {
    failures.push('Production config must include both Supabase settings or leave both empty.');
  } else if (supabaseUrl) {
    if (requireAccount !== false) failures.push('Cloud-enabled production config must preserve optional account login.');
  } else if (process.env.ALLOW_UNCONFIGURED_SUPABASE !== '1' || requireAccount !== false) {
    failures.push('Production config needs Supabase settings unless local-only mode is allowed and account login is optional.');
  }
} catch {
  failures.push('Cannot read or parse production app-config.js.');
}

// The checked-in REST adapter is a compatibility fallback, not the official SDK bundle.
// Production builds must run esbuild against supabase-bridge.js and emit the real package.
try {
  const [bundle, fallback] = await Promise.all([
    readFile(path.join(root, 'supabase.bundle.js'), 'utf8'),
    readFile(path.join(root, 'supabase-rest-fallback.js'), 'utf8')
  ]);
  if (bundle.trim() === fallback.trim() || bundle.includes('lightweight REST-compatible adapter')) {
    failures.push('www/supabase.bundle.js is only the REST fallback. Run npm run build:supabase with installed dependencies to generate the official supabase-js bundle.');
  }
  if (bundle.length < 50000) failures.push('www/supabase.bundle.js is unexpectedly small for the bundled official supabase-js SDK.');
} catch (error) { failures.push(`Cannot validate official Supabase bundle: ${error.message}`); }

try {
  const manifest = JSON.parse(await readFile(path.join(root, 'manifest.webmanifest'), 'utf8'));
  if (!manifest.name || !manifest.start_url || !manifest.icons?.length) failures.push('Web manifest is missing required PWA metadata.');
} catch (error) { failures.push(`Invalid production manifest: ${error.message}`); }

try {
  const html = await readFile(path.join(root, 'index.html'), 'utf8');
  const refs = [...html.matchAll(/(?:src|href)=["']([^"']+)["']/gi)]
    .map((m) => m[1])
    .filter((ref) => !/^(https?:)?\/\//i.test(ref) && !/^(#|data:|mailto:|tel:)/i.test(ref));
  for (const ref of new Set(refs)) {
    const clean = decodeURIComponent(ref.split(/[?#]/, 1)[0]).replace(/^\.\//, '');
    if (!clean) continue;
    try { await access(path.join(root, clean)); }
    catch { failures.push(`Broken production HTML reference: ${ref}`); }
  }
} catch (error) { failures.push(`Cannot read production index: ${error.message}`); }

try {
  const files = await readdir(root);
  if (!files.length) failures.push('Production output directory is empty.');
} catch { failures.push('Production output directory www/ does not exist.'); }

if (failures.length) {
  console.error(`PRODUCTION OUTPUT TESTS FAILED (${failures.length})\n${failures.join('\n')}`);
  process.exit(1);
}
console.log(`Production output tests passed. Verified ${required.length} required files and local HTML references.`);

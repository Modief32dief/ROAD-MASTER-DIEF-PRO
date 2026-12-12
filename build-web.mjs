if (existsSync('node_modules/.bin/esbuild') && existsSync('node_modules/@capacitor/local-notifications')) {
  const { spawnSync } = await import('node:child_process');
  const result = spawnSync(
    'node_modules/.bin/esbuild',
    [
      'notifications-native-entry.js',
      '--bundle',
      '--format=iife',
      '--target=es2020',
      '--outfile=' + nativeBundle
    ],
    { encoding: 'utf8' }
  );

  if (result.status !== 0) {
    throw new Error('Native notifications bundle failed: ' + (result.stderr || result.stdout));
  }
} else {
  await writeFile(nativeBundle, 'window.ROAD_PRO_NATIVE_NOTIFICATIONS = null;\n');
  console.warn('WARNING: Capacitor local notifications plugin is not installed; native scheduling will activate after npm install and cap sync.');
}

await mkdir('www', { recursive: true });

for (const entry of await readdir('www')) {
  await rm(www/${entry}, { recursive: true, force: true });
}

for (const file of required) {
  if (!existsSync(file)) {
    throw new Error(Required build input is missing: ${file}. Run npm install and npm run build first.);
  }
  await copyFile(file, www/${file});
}

if (existsSync('assets')) {
  await cp('assets', 'www/assets', { recursive: true });
}

for (const file of optional) {
  if (existsSync(file)) {
    await copyFile(file, www/${file});
  } else {
    console.warn(WARNING: ${file} not found (run npm run build:supabase));
  }
}

// Runtime config (public values only).
await writeFile('www/app-config.js', emittedConfig);

// Keep the service-worker cache version aligned with package.json.
const packageMeta = JSON.parse(await readFile('package.json', 'utf8'));
const swSource = await readFile('sw.js', 'utf8');
const cacheVersion = road-calculator-pro-v${packageMeta.version.replaceAll('.', '-')};
const swVersioned = swSource.replace(
  /const CACHE='[^']+';/,
  const CACHE='${cacheVersion}';
);
await writeFile('www/sw.js', swVersioned);

// Privacy policy.
const policy = (await readFile('privacy-policy.html', 'utf8'))
  .replaceAll('{{SUPPORT_EMAIL}}', cfg.supportEmail || 'support email (not configured)');
await writeFile('www/privacy-policy.html', policy);

// Verify the output directory contains every file referenced by the entry page.
const builtHtml = await readFile('www/index.html', 'utf8');
const localRefs = [...builtHtml.matchAll(/(?:src|href)=["']([^"']+)["']/gi)]
  .map(m => m[1])
  .filter(ref =>
    !/^(https?:)?\/\//i.test(ref) &&
    !ref.startsWith('#') &&
    !ref.startsWith('data:') &&
    !ref.startsWith('mailto:') &&
    !ref.startsWith('tel:')
  );

for (const ref of new Set(localRefs)) {
  const clean = decodeURIComponent(ref.split(/[?#]/, 1)[0]).replace(/^\.\//, '');
  if (clean && !existsSync(www/${clean})) {
    throw new Error(Built output is missing referenced asset: ${ref});
  }
}

for (const file of required) {
  if (!existsSync(www/${file})) {
    throw new Error(Build output is missing required file: www/${file});
  }
}

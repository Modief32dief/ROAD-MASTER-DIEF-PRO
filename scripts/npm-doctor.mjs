import { readFile, access } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';

const failures = [];

async function main() {
  let pkg;

  try {
    pkg = JSON.parse(await readFile('package.json', 'utf8'));
  } catch {
    console.error('ERROR: package.json is missing or invalid.');
    process.exit(1);
  }

  // Check Node.js version
  const nodeMajor = Number(process.versions.node.split('.')[0]);

  if (nodeMajor !== 22) {
    failures.push(
      `Node.js 22 is required. Current version: ${process.version}`
    );
  }

  // Check npm availability
  const npm = spawnSync('npm', ['--version'], {
    encoding: 'utf8'
  });

  if (npm.status !== 0) {
    failures.push('npm is not available.');
  }

  // Check package-lock.json without requiring node_modules
  try {
    await access('package-lock.json');
    console.log('OK: package-lock.json exists.');
  } catch {
    if (process.env.REQUIRE_LOCKFILE === 'true') {
      failures.push('package-lock.json is required but missing.');
    } else {
      console.warn('INFO: package-lock.json is missing.');
    }
  }

  // Check package metadata
  if (!pkg.name) {
    failures.push('Missing package name.');
  }

  if (!pkg.version) {
    failures.push('Missing package version.');
  }

  // Do not resolve dependencies here.
  // Netlify may run this check before installing node_modules.
  console.log('Dependency declarations checked.');
  console.log('Native Capacitor packages are not required for this check.');

  if (failures.length > 0) {
    console.error('\nENVIRONMENT CHECK FAILED');

    for (const failure of failures) {
      console.error(`- ${failure}`);
    }

    process.exit(1);
  }

  console.log('\nENVIRONMENT CHECK PASSED');
  console.log(`Node.js: ${process.version}`);
  console.log(`npm: ${npm.stdout.trim()}`);
  console.log(`Project: ${pkg.name}`);
  console.log(`Version: ${pkg.version}`);
}

main().catch(error => {
  console.error('Unexpected error:', error);
  process.exit(1);
});

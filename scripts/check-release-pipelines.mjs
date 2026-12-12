import { readFile } from 'node:fs/promises';

export async function checkReleasePipelines(netlify, scripts) {
  const failures = [];
  const buildCommand = netlify.match(/^\s*command\s*=\s*["']([^"']+)["']/m)?.[1];
  if (buildCommand !== 'npm run install:ci && npm run verify:release' || !scripts?.['install:ci']) {
    failures.push('Netlify must install dependencies and run release verification.');
  }
  const releaseSteps = scripts?.['verify:release']?.split(/\s*&&\s*/) ?? [];
  const buildIndex = releaseSteps.findIndex(step => /(?:^|\s)npm run build(?::release)?$/.test(step));
  const testIndex = releaseSteps.indexOf('npm test');
  const outputIndex = releaseSteps.findIndex(step => /(?:^|\s)npm run test:build$/.test(step));
  if (buildIndex < 0 || testIndex <= buildIndex || outputIndex <= testIndex) {
    failures.push('Netlify release verification must build the site, run the full regression suite, and validate the output.');
  }

  for (const name of ['ci-network-build', 'pages', 'verify', 'android-apk']) {
    const workflow = `.github/workflows/${name}.yml`;
    try {
      const content = await readFile(workflow, 'utf8');
      if (!content.includes('npm test')) failures.push(`${workflow} must run the full regression suite before release/build.`);
    } catch (error) {
      if (error.code !== 'ENOENT') throw error;
    }
  }
  return failures;
}

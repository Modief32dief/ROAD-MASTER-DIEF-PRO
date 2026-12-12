import assert from 'node:assert/strict';
import { readdir, readFile, stat } from 'node:fs/promises';
import { join } from 'node:path';
const html=await readFile('www/index.html','utf8');
const css=await readFile('www/style.css','utf8');
const dir='www/assets/elements';
const files=(await readdir(dir)).filter(x=>/^element-\d{3}\.svg$/.test(x));
assert.ok(files.length>=150,`Expected at least 150 new per-element SVGs, found ${files.length}`);
const refs=(html.match(/\.\/assets\/elements\/element-\d{3}\.svg/g)||[]);
assert.ok(refs.length>=150,`Expected at least 150 image references, found ${refs.length}`);
assert.ok(css.includes('.ui-element-art'));
for(const f of files){const body=await readFile(join(dir,f),'utf8');assert.match(body,/<svg[\s>]/);assert.match(body,/viewBox=/)}
console.log(`V78 visual asset tests passed: ${files.length} unique SVG illustrations and ${refs.length} live HTML references.`);

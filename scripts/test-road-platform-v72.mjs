import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const html=await readFile('index.html','utf8'),js=await readFile('road-platform-v72.js','utf8'),css=await readFile('road-platform-v72.css','utf8'),build=await readFile('build-web.mjs','utf8'),sw=await readFile('sw.js','utf8'),pkg=JSON.parse(await readFile('package.json','utf8'));
assert.equal(pkg.version,'79.0.0');
for(const id of ['v72Form','v72Layer','v72Pending','v72Ncr','v72Reinspect','v72Closed','v72Rows','v72Csv','v72Msg'])assert.ok(html.includes(`id="${id}"`),`missing ${id}`);
for(const file of ['road-platform-v72.js','road-platform-v72.css'])assert.ok(html.includes(file)&&build.includes(file));
for(const token of ['road_pro_v72_inspections','road_pro_v71_layers','requestNo','history','pending','pass','fail','reinspect','closed','createObjectURL'])assert.ok(js.includes(token),`missing workflow feature ${token}`);
assert.ok(sw.includes('road-calculator-pro-v79-0-0'));assert.ok(css.length>100);
console.log('V72 inspection request and NCR workflow checks passed.');

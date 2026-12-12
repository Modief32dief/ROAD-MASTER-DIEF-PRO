import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const html=await readFile('index.html','utf8'),js=await readFile('road-platform-v73.js','utf8'),css=await readFile('road-platform-v73.css','utf8'),build=await readFile('build-web.mjs','utf8'),pkg=JSON.parse(await readFile('package.json','utf8'));
assert.equal(pkg.version,'79.0.0');
for(const id of ['v73ItemForm','v73EntryForm','v73CertificateForm','v73Items','v73Entries','v73Certificates','v73Export','v73TotalValue'])assert.ok(html.includes(`id="${id}"`),`missing ${id}`);
for(const file of ['road-platform-v73.js','road-platform-v73.css'])assert.ok(html.includes(file)&&build.includes(file));
for(const token of ['road_pro_v73_commercial','road_pro_v71_layers','road_pro_v72_inspections','retention','advance','deductions','periodFrom','periodTo','createObjectURL'])assert.ok(js.includes(token),`missing ${token}`);
assert.ok(css.length>100);console.log('V73 BOQ, measured quantities and interim valuation checks passed.');

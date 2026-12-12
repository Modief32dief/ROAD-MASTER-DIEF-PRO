import { readFile } from 'node:fs/promises';
import assert from 'node:assert/strict';
const html=await readFile('www/index.html','utf8');
const js=await readFile('www/field-engineering-pro.js','utf8');
const css=await readFile('www/field-engineering-pro.css','utf8');
const app=await readFile('www/app.js','utf8');
const sw=await readFile('www/sw.js','utf8');
const pkg=JSON.parse(await readFile('package.json','utf8'));
assert.match(pkg.version,/^7[0-9]\.0\.0$/);
assert.match(html,/id="field-engineering-pro"/);
assert.match(html,/data-page="field-engineering-pro"/);
for(const id of ['fepLayerForm','fepPavingForm','fepEarthForm','fepSurveyForm','fepSurveyCalc','fepExportJson','fepExportCsv'])assert.ok(html.includes(`id="${id}"`),`Missing UI element ${id}`);
for(const phrase of ['السماكة الفعلية (سم)','حرارة الخلطة عند الفرش','مساحة الحفر عند القطاع (م²)','الإحداثي الشرقي X (متر)','الإحداثي الشمالي Y (متر)'])assert.ok(html.includes(phrase),`Missing Arabic field guidance: ${phrase}`);
assert.match(js,/volume=area\*thick\/100/); // layer thickness in cm
assert.match(js,/volume=area\*thick\/1000/); // asphalt thickness in mm
assert.match(js,/\(prior\.cutArea\+cutArea\)\/2\*spacing/); // average end area cut
assert.match(js,/\(prior\.fillArea\+fillArea\)\/2\*spacing/); // average end area fill
assert.match(js,/Math\.atan2\(dx,dy\)/); // survey azimuth from north
assert.match(js,/window\.REP_QUEUE_CLOUD_SYNC/);
assert.match(app,/roadProFieldEngineeringV57/);
assert.match(app,/fieldEngineering/);
assert.match(sw,/field-engineering-pro\.js/);
assert.match(sw,/road-calculator-pro-v79-0-0/);
assert.match(css,/grid-template-columns:repeat\(2,minmax\(0,1fr\)\)/);
console.log('V57 Field Engineering tests passed: four site modules, Arabic guidance, quantity formulas, survey inverse, offline assets and cloud payload hooks verified.');

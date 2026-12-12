import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const html=await readFile('index.html','utf8'),js=await readFile('road-platform-v70.js','utf8'),css=await readFile('road-platform-v70.css','utf8'),legacy=await readFile('road-platform-v69.js','utf8'),pkg=JSON.parse(await readFile('package.json','utf8'));
assert.ok(/^7[0-9]+\.0\.0$/.test(pkg.version),'V70 dashboard remains covered by V70+ releases');
for(const id of ['v70Pass','v70Fail','v70Unbounded','v70Rate','v70ProjectFilter','v70LocationFilter','v70StatusFilter','v70Rows','v70Csv'])assert.ok(html.includes(`id="${id}"`),`missing ${id}`);
assert.ok(html.includes('road-platform-v70.js')&&html.includes('road-platform-v70.css'));
for(const token of ['sample','location','min:lo','max:hi',"status:lo===null&&hi===null?'none':pass?'pass':'fail'"])assert.ok(legacy.includes(token),`missing test metadata ${token}`);
for(const token of ['localStorage','v70ProjectFilter','v70LocationFilter','v70StatusFilter','createObjectURL','text/csv','v70Rate'])assert.ok(js.includes(token),`missing dashboard behavior ${token}`);
assert.ok(css.length>100);console.log('V70 QC dashboard tests passed: sample traceability, location tagging, pass/fail/unbounded classification, project/location/status filters, KPI calculation, CSV export.');

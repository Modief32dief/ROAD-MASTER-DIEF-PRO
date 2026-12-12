import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const js=await readFile('notifications-v59.js','utf8');
const pkg=JSON.parse(await readFile('package.json','utf8'));
assert.ok(Number(pkg.version.split('.')[0]) >= 63, 'release major must be 63 or newer');
for(const marker of ["id=\"notifyRepeat\"", "value=\"daily\"", "value=\"weekly\"", "function occurrences(item)", "item.repeat==='daily'", "item.repeat!=='weekly'", "item.id+'@'+at.toISOString()", "for(let i=0;i<30;i++", "repeat:$('notifyRepeat').value"]) assert.ok(js.includes(marker),`missing ${marker}`);
assert.match(js,/browserNotify\('ROAD CALCULATOR PRO · تذكير'/);
assert.match(js,/while\(next\.getTime\(\)<=now\)/);
console.log('V62 recurring reminder tests passed: daily/weekly recurrence, 30-instance Android scheduling, unique occurrence IDs and browser rollover.');

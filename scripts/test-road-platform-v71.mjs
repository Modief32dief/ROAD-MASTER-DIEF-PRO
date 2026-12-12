import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const html=await readFile('index.html','utf8'),js=await readFile('road-platform-v71.js','utf8'),css=await readFile('road-platform-v71.css','utf8'),legacy=await readFile('road-platform-v69.js','utf8'),build=await readFile('build-web.mjs','utf8'),sw=await readFile('sw.js','utf8'),pkg=JSON.parse(await readFile('package.json','utf8'));
assert.equal(pkg.version,'79.0.0');
for(const id of ['v71LayerForm','v71TestLayer','v71LayerCount','v71ProjectCount','v71Done','v71Overall','v71Ncr','v71Layers','v71Export'])assert.ok(html.includes(`id="${id}"`),`missing ${id}`);
for(const token of ['road-platform-v71.js','road-platform-v71.css'])assert.ok(html.includes(token)&&build.includes(token)&&sw.includes(token));
assert.ok(legacy.includes("layerId:f.get('layerId')||''"),'test-layer relationship not persisted');
for(const token of ['road_pro_v71_layers','planned','executed','layerId','v71Overall','v71Ncr','createObjectURL'])assert.ok(js.includes(token),`missing ${token}`);
assert.ok(css.length>100);console.log('V71 layer progress and test traceability checks passed.');

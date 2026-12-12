import fs from 'node:fs'; import assert from 'node:assert/strict';
const js=fs.readFileSync('admin-campaigns-v63.js','utf8'); const app=fs.readFileSync('app.js','utf8'); const sql=fs.readFileSync('SUPABASE_V64_ACCESS_CONTROL.sql','utf8');
assert.match(js,/profiles/); assert.match(js,/data\?\.role==='admin'/); assert.match(js,/panel\.hidden=true/); assert.match(js,/roadpro-auth-changed/);
assert.match(app,/window\.ROAD_CLOUD_CLIENT=cloudClient/); assert.match(sql,/role text not null default 'user'/); assert.match(sql,/grant update \(full_name\)/i); assert.match(sql,/revoke update on table public\.profiles from authenticated/i);
console.log('V64 access-control foundation checks passed.');

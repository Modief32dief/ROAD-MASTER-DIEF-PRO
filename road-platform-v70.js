/* ROAD CALCULATOR PRO V70 — Quality Control Dashboard */
(()=>{'use strict';
const KEY='road_pro_v69_workspace';
const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const read=()=>{try{const d=JSON.parse(localStorage.getItem(KEY)||'{}');return {tests:Array.isArray(d.tests)?d.tests:[],projects:Array.isArray(d.projects)?d.projects:[]}}catch{return {tests:[],projects:[]}}};
const status=t=>t.status||(/خارج الحدود/.test(t.result||'')?'fail':/داخل الحدود/.test(t.result||'')?'pass':'none');
function render(){const {tests}=read(),project=($('v70ProjectFilter').value||'').trim().toLowerCase(),loc=($('v70LocationFilter').value||'').trim().toLowerCase(),filter=$('v70StatusFilter').value;
 const rows=tests.filter(t=>(!project||String(t.project||'').toLowerCase().includes(project))&&(!loc||String(t.location||'').toLowerCase().includes(loc))&&(filter==='all'||status(t)===filter));
 const pass=rows.filter(t=>status(t)==='pass').length,fail=rows.filter(t=>status(t)==='fail').length,none=rows.filter(t=>status(t)==='none').length,decided=pass+fail;
 $('v70Pass').textContent=pass;$('v70Fail').textContent=fail;$('v70Unbounded').textContent=none;$('v70Rate').textContent=decided?`${(pass/decided*100).toFixed(1)}%`:'—';
 $('v70Rows').innerHTML=rows.slice().reverse().map(t=>`<tr><td>${esc((t.date||'').slice(0,10))}</td><td>${esc(t.project)}</td><td>${esc(t.sample||'—')}</td><td>${esc(t.location||'—')}</td><td>${esc(t.kind)}</td><td>${esc(t.result)} ${esc(t.unit)}</td><td><span class="v70-badge ${status(t)}">${status(t)==='pass'?'مطابق':status(t)==='fail'?'غير مطابق':'بدون حدود'}</span></td></tr>`).join('')||'<tr><td colspan="7">لا توجد نتائج مطابقة للتصفية</td></tr>';
 const byProject={};rows.forEach(t=>{const k=t.project||'غير محدد';byProject[k]=(byProject[k]||0)+1});$('v70Summary').innerHTML=`عدد السجلات المعروضة: <b>${rows.length}</b> — نسبة المطابقة محسوبة من النتائج ذات حدود قبول فقط.<br>${Object.entries(byProject).map(([k,v])=>`${esc(k)}: ${v}`).join(' | ')||'لا توجد مشروعات في النتائج.'}`;
 }
['v70ProjectFilter','v70LocationFilter','v70StatusFilter'].forEach(id=>$(id).addEventListener('input',render));
$('v70Csv').addEventListener('click',()=>{const {tests}=read(),project=$('v70ProjectFilter').value.trim().toLowerCase(),loc=$('v70LocationFilter').value.trim().toLowerCase(),filter=$('v70StatusFilter').value;const rows=tests.filter(t=>(!project||String(t.project||'').toLowerCase().includes(project))&&(!loc||String(t.location||'').toLowerCase().includes(loc))&&(filter==='all'||status(t)===filter));const cols=['date','project','sample','location','kind','value','unit','min','max','status'];const csv='\ufeff'+[cols.join(','),...rows.map(t=>cols.map(k=>'"'+String(k==='status'?status(t):(t[k]??'')).replace(/"/g,'""')+'"').join(','))].join('\r\n');const url=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download='road-quality-control-v70.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)});
 window.addEventListener('storage',e=>{if(e.key===KEY)render()});render();
})();

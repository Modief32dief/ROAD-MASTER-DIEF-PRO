/* ROAD CALCULATOR PRO V58 - Lab sample tracking, sieve gradation and moisture/density */
(()=>{'use strict';
const KEY='roadProLabQualityV58';
const $=id=>document.getElementById(id);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const n=v=>v===''||v==null?null:Number(v);
const fmt=v=>Number(v).toLocaleString('ar-EG',{maximumFractionDigits:3});
const uid=()=>`${Date.now()}-${Math.random().toString(36).slice(2,9)}`;
const now=()=>new Date().toISOString();
let state;
try{state=JSON.parse(localStorage.getItem(KEY)||'null')||{samples:[],sieve:[],moisture:[]}}catch{state={samples:[],sieve:[],moisture:[]}}
for(const k of ['samples','sieve','moisture'])if(!Array.isArray(state[k]))state[k]=[];
function save(){try{localStorage.setItem(KEY,JSON.stringify(state));window.REP_QUEUE_CLOUD_SYNC?.();render();return true}catch(e){alert('تعذر حفظ بيانات المعمل على الجهاز. صدّر نسخة JSON وتحقق من مساحة التخزين.');return false}}
function sampleName(id){const x=state.samples.find(s=>s.id===id);return x?`${x.code} — ${x.project}`:'غير مرتبطة بعينة'}
function rows(id,items,kind,label){const el=$(id);if(!el)return;el.innerHTML=items.slice().reverse().map(x=>`<article class="list-item"><span><b>${esc(label(x))}</b><small>${esc(x.project||sampleName(x.sampleId))} · ${new Date(x.createdAt).toLocaleString('ar-EG')}</small></span><button type="button" class="danger" data-lab58-del="${kind}:${esc(x.id)}">حذف</button></article>`).join('')||'<p class="muted">لا توجد سجلات حتى الآن.</p>'}
function render(){
 $('lab58SampleCount').textContent=state.samples.length;$('lab58SieveCount').textContent=state.sieve.length;$('lab58MoistCount').textContent=state.moisture.length;
 rows('lab58SampleRows',state.samples,'samples',x=>`${x.code} · ${x.material} · ${x.layer||'دون طبقة'}`);
 rows('lab58SieveRows',state.sieve,'sieve',x=>`التدرج ${sampleName(x.sampleId)} · المار من 0.075 مم: ${fmt(x.passing.at(-1))}%`);
 rows('lab58MoistRows',state.moisture,'moisture',x=>`الرطوبة ${fmt(x.moisture)}% · الكثافة الجافة ${fmt(x.dryDensity)} Mg/m³${x.compaction==null?'':` · الدمك ${fmt(x.compaction)}%`}`);
 for(const id of ['lab58SieveSample','lab58MoistSample']){const el=$(id),old=el.value;el.innerHTML='<option value="">اختر عينة (اختياري)</option>'+state.samples.map(x=>`<option value="${esc(x.id)}">${esc(x.code)} — ${esc(x.project)}</option>`).join('');el.value=state.samples.some(x=>x.id===old)?old:'';}
}
$('lab58SampleForm').addEventListener('submit',e=>{e.preventDefault();const x=Object.fromEntries(new FormData(e.currentTarget));x.code=x.code.trim();x.project=x.project.trim();if(state.samples.some(s=>s.project.toLowerCase()===x.project.toLowerCase()&&s.code.toLowerCase()===x.code.toLowerCase()))return alert('كود العينة مستخدم بالفعل في هذا المشروع. اختر كوداً مختلفاً.');state.samples.push({id:uid(),createdAt:now(),...x});if(save())e.currentTarget.reset();});
$('lab58SieveForm').addEventListener('submit', e => {
 e.preventDefault();
 const x=Object.fromEntries(new FormData(e.currentTarget));
 const total=n(x.totalMass);
 const keys=[['4.75 مم','s475'],['2.00 مم','s2'],['0.425 مم','s425'],['0.075 مم','s075'],['الصينية','pan']];
 const masses=keys.map(([,k])=>n(x[k]));
 if(!Number.isFinite(total)||total<=0||masses.some(v=>!Number.isFinite(v)||v<0)) return alert('راجع الوزن الكلي وأوزان المناخل. يجب أن تكون جميع الأوزان أرقاماً غير سالبة.');
 const retained=masses.reduce((a,b)=>a+b,0);
 if(retained>total*1.005) return alert(`مجموع الأوزان المحتجزة (${fmt(retained)} جم) أكبر من وزن العينة (${fmt(total)} جم). راجع الأوزان أو وحداتها.`);
 const rowsOut=[];
 let cumulative=0;
 for(let i=0;i<keys.length;i++){
  cumulative+=masses[i];
  rowsOut.push({sieve:keys[i][0],retained:masses[i],cumulative,retainedPct:masses[i]/total*100,cumulativePct:cumulative/total*100,passing:Math.max(0,(total-cumulative)/total*100)});
 }
 const recovery=retained/total*100;
 const row={id:uid(),createdAt:now(),sampleId:x.sampleId||null,totalMass:total,method:x.method.trim(),sieves:rowsOut,passing:rowsOut.map(r=>r.passing),recoveredMass:retained,recoveryPct:recovery,lossMass:total-retained};
 state.sieve.push(row);
 if(save()){
  const detail=rowsOut.map(r=>`${r.sieve}: محتجز تراكمي ${fmt(r.cumulativePct)}% — مار ${fmt(r.passing)}%`).join('\n');
  $('lab58SieveResult').textContent=`تم حساب التدرج وحفظه.\nالوزن الأصلي: ${fmt(total)} جم\nمجموع الأوزان المسترجعة: ${fmt(retained)} جم\nنسبة استرجاع الوزن: ${fmt(recovery)}%\nالفارق غير المسترجع: ${fmt(total-retained)} جم\n\n${detail}\n\nراجع فقد الغسيل/النخل وطريقة الاختبار قبل اعتماد المنحنى.`;
  e.currentTarget.reset();
  for(const k of ['s475','s2','s425','s075','pan']) e.currentTarget.elements[k].value='0';
 }
});
$('lab58MoistForm').addEventListener('submit', e => {
 e.preventDefault();
 const x=Object.fromEntries(new FormData(e.currentTarget));
 const wet=n(x.wetMass),dry=n(x.dryMass),volume=n(x.volume),mdd=n(x.mdd);
 if(![wet,dry,volume].every(Number.isFinite)||wet<=0||dry<=0||volume<=0||wet<dry) return alert('راجع الأوزان والحجم. يجب أن يكون وزن التربة الرطبة أكبر من أو مساوياً لوزنها الجاف، وجميع القيم موجبة.');
 if(mdd!==null&&(!Number.isFinite(mdd)||mdd<=0)) return alert('أقصى كثافة جافة يجب أن تكون قيمة موجبة.');
 const moisture=(wet-dry)/dry*100;
 const wetDensity=wet/volume;
 const dryDensity=wetDensity/(1+moisture/100);
 const compaction=mdd===null?null:dryDensity/mdd*100;
 const row={id:uid(),createdAt:now(),sampleId:x.sampleId||null,wetMass:wet,dryMass:dry,volume,mdd,method:x.method.trim(),moisture,wetDensity,dryDensity,compaction};
 state.moisture.push(row);
 if(save()){
  const comp=mdd===null?'لم تدخل MDD؛ لم تُحسب نسبة الدمك.':`نسبة الدمك = الكثافة الجافة ÷ MDD × 100\nنسبة الدمك: ${fmt(compaction)}%`;
  $('lab58MoistResult').textContent=`تم الحساب والحفظ.\nمحتوى الرطوبة = (الوزن الرطب − الوزن الجاف) ÷ الوزن الجاف × 100\nمحتوى الرطوبة: ${fmt(moisture)}%\nالكثافة الرطبة: ${fmt(wetDensity)} Mg/m³\nالكثافة الجافة: ${fmt(dryDensity)} Mg/m³\n${comp}\n\nتأكد أن الحجم باللتر والكتل بالكيلوجرام وأن MDD تخص نفس المادة وطريقة بروكتور.`;
  e.currentTarget.reset();
 }
});
document.addEventListener('click',e=>{const b=e.target.closest('[data-lab58-del]');if(!b)return;const [kind,id]=b.dataset.lab58Del.split(':');if(!['samples','sieve','moisture'].includes(kind))return;if(kind==='samples'&&(state.sieve.some(x=>x.sampleId===id)||state.moisture.some(x=>x.sampleId===id)))return alert('لا يمكن حذف العينة لأنها مرتبطة بنتائج. احذف النتائج المرتبطة أولاً أو احتفظ بالعينة للتتبع.');if(!confirm('هل تريد حذف هذا السجل؟'))return;state[kind]=state[kind].filter(x=>x.id!==id);save();});
function download(name,content,type){const u=URL.createObjectURL(new Blob([content],{type}));const a=document.createElement('a');a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),1000)}
$('lab58Export').addEventListener('click',()=>download('road-pro-lab-v58-backup.json',JSON.stringify({format:'ROAD-PRO-LAB-V58',exportedAt:now(),records:state},null,2),'application/json'));
$('lab58Csv').addEventListener('click',()=>{const out=[['نوع السجل','كود العينة','المشروع','التاريخ','البيانات']];for(const x of state.samples)out.push(['عينة',x.code,x.project,x.date,JSON.stringify(x)]);for(const x of state.sieve)out.push(['تدرج حبيبي',sampleName(x.sampleId),'',x.createdAt,JSON.stringify(x)]);for(const x of state.moisture)out.push(['رطوبة وكثافة',sampleName(x.sampleId),'',x.createdAt,JSON.stringify(x)]);const csv='\ufeff'+out.map(r=>r.map(v=>'"'+String(v??'').replaceAll('"','""')+'"').join(',')).join('\r\n');download('road-pro-lab-v58.csv',csv,'text/csv;charset=utf-8')});
window.ROAD_PRO_REFRESH_LAB_V58=()=>{try{state=JSON.parse(localStorage.getItem(KEY)||'null')||state;for(const k of ['samples','sieve','moisture'])if(!Array.isArray(state[k]))state[k]=[];render()}catch{}};
window.addEventListener('storage',e=>{if(e.key===KEY)window.ROAD_PRO_REFRESH_LAB_V58()});render();
})();

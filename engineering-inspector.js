(()=>{'use strict';
const KEY='roadProEngineeringV53';
const $=id=>document.getElementById(id);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid=()=>globalThis.crypto?.randomUUID?.()||('rei-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2));
const blank=()=>({defects:[],tests:[],layers:[]});
let state=load();
function load(){try{const v=JSON.parse(localStorage.getItem(KEY)||'null');return {...blank(),...(v&&typeof v==='object'?v:{})}}catch{return blank()}}
function save(){try{localStorage.setItem(KEY,JSON.stringify(state));window.REP_QUEUE_CLOUD_SYNC?.();render();return true}catch{alert('تعذر حفظ البيانات. صدّر نسخة JSON وتحقق من مساحة التخزين.');return false}}
function add(form,kind){const x=Object.fromEntries(new FormData(form));if(!x.project?.trim())return alert('اسم المشروع مطلوب.');
 if(kind==='defects'){const l=Number(x.length||0),w=Number(x.width||0);if(l<0||w<0||!Number.isFinite(l*w))return alert('راجع أبعاد العيب.');state.defects.push({...x,area:+(l*w).toFixed(3),id:uid(),createdAt:new Date().toISOString()})}
 if(kind==='tests'){const value=Number(x.value),min=x.min===''?null:Number(x.min),max=x.max===''?null:Number(x.max);if(!Number.isFinite(value)||(min!==null&&!Number.isFinite(min))||(max!==null&&!Number.isFinite(max))||(min!==null&&max!==null&&min>max))return alert('تحقق من القيمة وحدود القبول؛ الحد الأدنى لا يمكن أن يتجاوز الأعلى.');const bounded=min!==null||max!==null;const accepted=bounded&&(min===null||value>=min)&&(max===null||value<=max);state.tests.push({...x,min,max,value,assessment:!bounded?'غير مقيم — أدخل حدود المواصفة':accepted?'داخل الحدود المدخلة':'خارج الحدود المدخلة',id:uid(),createdAt:new Date().toISOString()})}
 if(kind==='layers')state.layers.push({...x,id:uid(),createdAt:new Date().toISOString()});form.reset();save();}
function rows(id,items,kind,make){const box=$(id);if(!box)return;box.innerHTML=items.slice().reverse().map(x=>`<article class="rei-row"><div><b>${make(x)}</b><small>${esc(x.project)} · ${esc(x.station||x.start||'')} · ${esc(new Date(x.createdAt).toLocaleString('ar-EG'))}</small></div><button class="danger" type="button" data-rei-delete="${kind}:${esc(x.id)}">حذف</button></article>`).join('')||'<p class="muted">لا توجد سجلات بعد.</p>'}
function render(){ $('reiDefectCount').textContent=state.defects.length;$('reiTestCount').textContent=state.tests.length;$('reiFailCount').textContent=state.tests.filter(x=>x.assessment==='خارج الحدود المدخلة').length;$('reiLayerCount').textContent=state.layers.length;
 rows('reiDefectRows',state.defects,'defects',x=>`${esc(x.type)} · شدة ${esc(x.severity)} · مساحة تقريبية ${esc(x.area)} م²`);
 rows('reiTestRows',state.tests,'tests',x=>`${esc(x.testName)}: ${esc(x.value)} ${esc(x.unit)} — ${esc(x.assessment)} (حدود ${x.min??'—'} إلى ${x.max??'—'})`);
 rows('reiLayerRows',state.layers,'layers',x=>`${esc(x.layer)} · ${esc(x.status)} · ${esc(x.station)} — سطح ${esc(x.surface)} / هندسة ${esc(x.geometry)} / سماكة ${esc(x.thickness)} / اختبارات ${esc(x.tests)}`);
}
$('reiDefectForm')?.addEventListener('submit',e=>{e.preventDefault();add(e.currentTarget,'defects')});
$('reiTestForm')?.addEventListener('submit',e=>{e.preventDefault();add(e.currentTarget,'tests')});
$('reiLayerForm')?.addEventListener('submit',e=>{e.preventDefault();add(e.currentTarget,'layers')});
document.addEventListener('click',e=>{const b=e.target.closest('[data-rei-delete]');if(!b)return;const [kind,id]=b.dataset.reiDelete.split(':');if(!state[kind]?.some(x=>x.id===id)||!confirm('تأكيد حذف السجل؟'))return;state[kind]=state[kind].filter(x=>x.id!==id);save()});
$('reiCrossfall')?.addEventListener('click',()=>{const rise=Number($('reiRise').value),run=Number($('reiRun').value);if(!Number.isFinite(rise)||!Number.isFinite(run)||run<=0)return alert('أدخل فرق منسوب صحيحاً وعرضاً أكبر من صفر.');$('reiCrossfallOut').textContent=`الميل العرضي = ${(rise/(run*1000)*100).toFixed(3)}% (${rise>=0?'ارتفاع':'انخفاض'} حسب إشارة فرق المنسوب).`});
$('reiVolume')?.addEventListener('click',()=>{const a=Number($('reiArea').value),t=Number($('reiThick').value),w=Number($('reiWaste').value);if(![a,t,w].every(Number.isFinite)||a<0||t<0||w<0||w>100)return alert('تحقق من المساحة والسماكة والهالك (0–100%).');const base=a*t/1000;$('reiVolumeOut').textContent=`الحجم الصافي: ${base.toFixed(3)} م³ · مع الهالك: ${(base*(1+w/100)).toFixed(3)} م³.`});
function download(name,data,type){const url=URL.createObjectURL(new Blob([data],{type}));const a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1200)}
$('reiExport')?.addEventListener('click',()=>download('road-engineering-inspector-v53.json',JSON.stringify({format:'ROAD-ENGINEERING-INSPECTOR-V53',exportedAt:new Date().toISOString(),...state},null,2),'application/json'));
$('reiCsv')?.addEventListener('click',()=>{const rows=[['النوع','المشروع','التفاصيل','التاريخ'],...state.defects.map(x=>['عيب رصف',x.project,`${x.type} ${x.start}-${x.end} ${x.area}م2`,x.createdAt]),...state.tests.map(x=>['اختبار جودة',x.project,`${x.testName}: ${x.value} ${x.unit} / ${x.assessment}`,x.createdAt]),...state.layers.map(x=>['فحص طبقة',x.project,`${x.layer} ${x.station} / ${x.status}`,x.createdAt])];download('road-engineering-inspector-v53.csv','\ufeff'+rows.map(r=>r.map(v=>'"'+String(v??'').replaceAll('"','""')+'"').join(',')).join('\r\n'),'text/csv;charset=utf-8')});
window.ROAD_PRO_EXPORT_ENGINEERING_INSPECTOR=()=>state;window.ROAD_PRO_REFRESH_ENGINEERING_INSPECTOR=render;window.addEventListener('storage',e=>{if(e.key===KEY){state=load();render()}});render();
})();

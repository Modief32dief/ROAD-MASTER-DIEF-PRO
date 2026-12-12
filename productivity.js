(()=>{
'use strict';
const KEY='roadProProductivityV483';
const $=id=>document.getElementById(id);
const number=id=>Number($(id)?.value);
const fmt=value=>new Intl.NumberFormat('ar-EG',{maximumFractionDigits:2}).format(value);
const setResult=value=>['prodResult','prodPerformanceResult'].forEach(id=>{const el=$(id);if(el)el.textContent=value});
const safe=value=>String(value??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
let latest=null;
const read=()=>{try{const value=JSON.parse(localStorage.getItem(KEY)||'[]');return Array.isArray(value)?value:[]}catch(_){return[]}};
const write=rows=>{localStorage.setItem(KEY,JSON.stringify(rows));try{window.REP_QUEUE_CLOUD_SYNC?.()}catch(_){/* local save remains authoritative */}};
function calculate(){
 const fleet=number('prodFleet'),capacity=number('prodCapacity'),cycle=number('prodCycle'),hours=number('prodHours'),eff=number('prodEfficiency'),target=number('prodTarget');
 const valid=Number.isInteger(fleet)&&fleet>=1&&fleet<=500&&capacity>0&&cycle>0&&hours>0&&hours<=24&&eff>0&&eff<=100&&target>=0&&[fleet,capacity,cycle,hours,eff,target].every(Number.isFinite);
 if(!valid){setResult('راجع المدخلات: عدد المعدات من 1 إلى 500، الحمولة وزمن الدورة والساعات موجبة، الكفاءة بين 1 و100%.');$('prodSave').disabled=true;latest=null;return}
 const tripsPerUnit=(hours*60/cycle)*(eff/100), perUnit=tripsPerUnit*capacity, total=perUnit*fleet, achievement=target>0?total/target*100:null;
 latest={activity:$('prodActivity').value.trim()||'نشاط غير محدد',fleet,capacity,cycle,hours,eff,target,date:$('prodDate').value||new Date().toISOString().slice(0,10),tripsPerUnit,perUnit,total,achievement,createdAt:new Date().toISOString()};
 $('prodExpected').textContent=fmt(total);$('prodPerUnit').textContent=fmt(perUnit);$('prodAchievement').textContent=achievement===null?'—':fmt(achievement)+'%';
 setResult(`الإنتاج المتوقع للأسطول: ${fmt(total)} طن/يوم\nعدد النقلات النظري لكل معدة بعد الكفاءة: ${fmt(tripsPerUnit)} نقلة/يوم\nإنتاج المعدة الواحدة: ${fmt(perUnit)} طن/يوم\n${target>0?`الفرق عن المستهدف: ${fmt(total-target)} طن (${fmt(achievement)}% من المستهدف)`:'لم يتم إدخال مستهدف للمقارنة.'}\nتنبيه: افتراض زمن دورة ثابت وكفاءة تشغيل موحدة لكل المعدات.`);
 $('prodMeter').style.width=Math.max(0,Math.min(100,achievement||0))+'%';$('prodSave').disabled=false;
}
function render(){const rows=read();$('prodRecordCount').textContent=rows.length;$('prodHistory').replaceChildren();if(!rows.length){const p=document.createElement('p');p.className='empty';p.textContent='لا توجد سجلات محفوظة حتى الآن.';$('prodHistory').append(p);return}
 rows.slice().reverse().forEach(row=>{const article=document.createElement('article');article.className='library-entry';article.innerHTML=`<b>${safe(row.activity)}</b><p>${safe(row.date)} · ${fmt(Number(row.total)||0)} طن/يوم · ${safe(row.fleet)} معدة</p><p class="muted">تحقيق المستهدف: ${row.achievement==null?'غير محدد':fmt(Number(row.achievement))+'%'}</p><button class="outline" type="button" data-prod-delete="${safe(row.id)}">حذف السجل</button>`;$('prodHistory').append(article)})}
$('prodCalculate')?.addEventListener('click',calculate);
$('prodSave')?.addEventListener('click',()=>{if(!latest)return;const rows=read();rows.push({...latest,id:globalThis.crypto?.randomUUID?.()||String(Date.now())});write(rows);render();$('prodSave').disabled=true;const toast=$('toast');if(toast){toast.textContent='تم حفظ سجل الإنتاجية';toast.classList.add('show');setTimeout(()=>toast.classList.remove('show'),2200)}});
$('prodReset')?.addEventListener('click',()=>{['prodActivity','prodFleet','prodCapacity','prodCycle','prodHours','prodEfficiency','prodTarget'].forEach(id=>{const el=$(id);if(el)el.value=({prodFleet:5,prodCapacity:20,prodCycle:45,prodHours:8,prodEfficiency:80,prodTarget:500}[id]??'')});setResult('أدخل بيانات التشغيل ثم اضغط احسب الإنتاجية.');$('prodSave').disabled=true;latest=null;['prodExpected','prodPerUnit','prodAchievement'].forEach(id=>$(id).textContent='—');$('prodMeter').style.width='0%' });
$('prodHistory')?.addEventListener('click',event=>{const button=event.target.closest('[data-prod-delete]');if(!button)return;write(read().filter(row=>String(row.id)!==button.dataset.prodDelete));render()});
$('prodClear')?.addEventListener('click',()=>{if(!read().length)return;if(!confirm('هل تريد مسح جميع سجلات الإنتاجية من هذا الجهاز؟'))return;write([]);render()});
$('prodExport')?.addEventListener('click',()=>{const rows=read();if(!rows.length){alert('لا توجد سجلات للتصدير.');return}const cols=['date','activity','fleet','capacity','cycle','hours','eff','tripsPerUnit','perUnit','total','target','achievement'];const csv='\uFEFF'+[cols.join(','),...rows.map(r=>cols.map(k=>'"'+String(r[k]??'').replace(/"/g,'""')+'"').join(','))].join('\r\n');const url=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download='road-productivity-history.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)});
window.REP_REFRESH_PRODUCTIVITY=render;
if($('prodDate'))$('prodDate').value=new Date().toISOString().slice(0,10);
render();
})();

(()=>{'use strict';
const KEY='roadProGovernanceV52';
const $=id=>document.getElementById(id);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid=()=>globalThis.crypto?.randomUUID?.()||('g'+Date.now().toString(36)+Math.random().toString(36).slice(2));
const blank=()=>({team:[],handovers:[],audit:[]});
let state=load();
function load(){try{const x=JSON.parse(localStorage.getItem(KEY)||'null');return {...blank(),...(x&&typeof x==='object'?x:{})}}catch{return blank()}}
function save(){try{localStorage.setItem(KEY,JSON.stringify(state));window.REP_QUEUE_CLOUD_SYNC?.();render();return true}catch(e){alert('تعذر الحفظ المحلي. صدّر نسخة البيانات وتحقق من مساحة الجهاز.');return false}}
function audit(action,kind,summary,actor){state.audit.unshift({id:uid(),at:new Date().toISOString(),actor:actor||'غير محدد',action,kind,summary});state.audit=state.audit.slice(0,500)}
function render(){
 const count=(id,n)=>{if($(id))$(id).textContent=String(n)};
 count('govTeamCount',state.team.length);count('govHandoverCount',state.handovers.length);count('govAuditCount',state.audit.length);
 const active=state.team.filter(x=>x.status==='نشط').length;count('govActiveCount',active);
 $('govTeamRows').innerHTML=state.team.slice().reverse().map(x=>`<article class="gov-row"><div><b>${esc(x.name)}</b><small>${esc(x.role)} · ${esc(x.project||'عام')} · ${esc(x.phone||'بدون هاتف')} · ${esc(x.status)}</small></div><button class="danger" data-gov-delete="team:${esc(x.id)}">حذف</button></article>`).join('')||'<p class="muted">لا يوجد أعضاء فريق مسجلون.</p>';
 $('govHandoverRows').innerHTML=state.handovers.slice().reverse().map(x=>`<article class="gov-row"><div><b>${esc(x.date)} · ${esc(x.shift)} — ${esc(x.project)}</b><small>من: ${esc(x.from)} ← إلى: ${esc(x.to)} · حالة: ${esc(x.status)}<br>المنفذ: ${esc(x.work)}<br>مفتوح: ${esc(x.openItems||'لا يوجد')}<br>ملاحظات: ${esc(x.notes||'—')}</small></div><button class="danger" data-gov-delete="handovers:${esc(x.id)}">حذف</button></article>`).join('')||'<p class="muted">لا توجد تسليمات ورديات مسجلة.</p>';
 $('govAuditRows').innerHTML=state.audit.slice(0,60).map(x=>`<article class="gov-row"><div><b>${esc(x.action)} · ${esc(x.kind)}</b><small>${esc(new Date(x.at).toLocaleString('ar-EG'))} · ${esc(x.actor)}<br>${esc(x.summary)}</small></div></article>`).join('')||'<p class="muted">سجل التدقيق فارغ.</p>';
 $('govSyncNote').textContent=navigator.onLine?'البيانات محفوظة محلياً وتُضاف إلى حمولة المزامنة عند تهيئة الاتصال.':'وضع دون اتصال: البيانات محفوظة على هذا الجهاز.';
}
$('govTeamForm')?.addEventListener('submit',e=>{e.preventDefault();const x=Object.fromEntries(new FormData(e.currentTarget));if(!x.name.trim()||!x.role.trim())return alert('أدخل الاسم والدور الوظيفي.');state.team.push({...x,id:uid(),createdAt:new Date().toISOString()});audit('إضافة','عضو فريق',`${x.name} — ${x.role}`,x.actor);e.currentTarget.reset();save()});
$('govHandoverForm')?.addEventListener('submit',e=>{e.preventDefault();const x=Object.fromEntries(new FormData(e.currentTarget));if(!x.project.trim()||!x.date||!x.from.trim()||!x.to.trim()||!x.work.trim())return alert('أكمل المشروع والتاريخ والمسلّم والمستلم والأعمال.');state.handovers.push({...x,id:uid(),createdAt:new Date().toISOString()});audit('تسجيل تسليم وردية','تسليم موقع',`${x.project} / ${x.shift}: ${x.from} إلى ${x.to}`,x.from);e.currentTarget.reset();save()});
document.addEventListener('click',e=>{const b=e.target.closest('[data-gov-delete]');if(!b)return;const [kind,id]=b.dataset.govDelete.split(':');const item=state[kind]?.find(x=>x.id===id);if(!item||!confirm('تأكيد حذف السجل؟ سيتم تسجيل عملية الحذف في سجل التدقيق.'))return;state[kind]=state[kind].filter(x=>x.id!==id);audit('حذف',kind,`${item.name||item.project||item.shift||id}`, 'مستخدم التطبيق');save()});
function download(name,data,type){const u=URL.createObjectURL(new Blob([data],{type}));const a=document.createElement('a');a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),1200)}
$('govExport')?.addEventListener('click',()=>download('road-pro-governance-v52.json',JSON.stringify({format:'ROAD-PRO-GOVERNANCE-V52',exportedAt:new Date().toISOString(),...state},null,2),'application/json'));
$('govAuditCsv')?.addEventListener('click',()=>{const rows=[['التاريخ','المستخدم المدخل','العملية','القسم','التفاصيل'],...state.audit.map(x=>[x.at,x.actor,x.action,x.kind,x.summary])];const csv='\ufeff'+rows.map(r=>r.map(v=>'"'+String(v??'').replaceAll('"','""')+'"').join(',')).join('\r\n');download('road-pro-audit-log.csv',csv,'text/csv;charset=utf-8')});
window.ROAD_PRO_EXPORT_GOVERNANCE=()=>state;window.ROAD_PRO_REFRESH_GOVERNANCE=render;window.addEventListener('storage',e=>{if(e.key===KEY){state=load();render()}});render();
})();

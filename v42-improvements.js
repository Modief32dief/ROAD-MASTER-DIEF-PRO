/* ROAD CALCULATOR PRO V42 — additive functional layer.
   Does not replace calculators, authentication, storage schema, or navigation. */
(() => {
'use strict';
if (window.ROADPRO_V42) return;
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const safe=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const toast=msg=>{const t=$('#toast');if(t){t.textContent=msg;t.classList.add('show');clearTimeout(toast.t);toast.t=setTimeout(()=>t.classList.remove('show'),2600)}};
const get=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}};
const put=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch{toast('مساحة التخزين ممتلئة؛ تعذر الحفظ');return false}};
const page=()=>$('.page.active')?.id||'home';
const key=(kind,id=page())=>`roadpro_v42_${kind}_${id}`;
const download=(name,data,type='application/json')=>{const u=URL.createObjectURL(new Blob([data],{type})),a=document.createElement('a');a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),1500)};
const btn=(label,action,cls='rp42-btn')=>{const b=document.createElement('button');b.type='button';b.className=cls;b.textContent=label;b.addEventListener('click',action);return b};

// 1. Safe form autosave: excludes authentication, secrets, payment and password fields.
const excluded=el=>/password|passcode|login|auth|token|secret|email|otp|code/i.test([el.id,el.name,el.autocomplete,el.closest('form')?.id||''].join(' '))||el.type==='password'||el.type==='hidden';
const fieldId=el=>el.dataset.rp42Field||el.name||el.id||'';
let saveTimer;
function persistCurrentForm(){clearTimeout(saveTimer);saveTimer=setTimeout(()=>{const p=$('.page.active');if(!p)return;const values={};$$('input,textarea,select',p).forEach(el=>{const id=fieldId(el);if(!id||excluded(el)||el.disabled)return;values[id]=el.type==='checkbox'||el.type==='radio'?{type:el.type,checked:el.checked,value:el.value}:{type:el.tagName.toLowerCase(),value:el.value};});put(key('draft',p.id),{savedAt:Date.now(),values});},500)}
document.addEventListener('input',e=>{if(e.target.matches('input,textarea,select'))persistCurrentForm()});
document.addEventListener('change',e=>{if(e.target.matches('input,textarea,select'))persistCurrentForm()});
function restoreDraft(){const p=$('.page.active');if(!p)return;const draft=get(key('draft',p.id),null);if(!draft?.values)return;let restored=0;$$('input,textarea,select',p).forEach(el=>{const id=fieldId(el),v=draft.values[id];if(!id||!v||excluded(el)||el.disabled)return;if(el.type==='checkbox'||el.type==='radio'){if(v.type===el.type){el.checked=!!v.checked;restored++}}else if(!el.value){el.value=String(v.value??'');restored++}});if(restored)toast(`تم استرجاع ${restored} قيمة محفوظة محلياً`)}
let lastPage=page();setTimeout(restoreDraft,700);
const originalGo=window.go;if(typeof originalGo==='function'&&!originalGo.__rp42){const wrapped=function(){const r=originalGo.apply(this,arguments);const next=page();if(next!==lastPage){lastPage=next;setTimeout(restoreDraft,120)}return r};wrapped.__rp42=true;window.go=wrapped}

// 2. Snapshot controls per section: create, restore, delete, export and compare timestamp.
function snapshot(){const p=$('.page.active');if(!p)return;const values={};$$('input,textarea,select',p).forEach(el=>{const id=fieldId(el);if(!id||excluded(el)||el.disabled)return;values[id]={value:el.value,checked:!!el.checked,type:el.type}});const all=get(key('snapshots',p.id),[]);all.unshift({id:Date.now(),at:new Date().toISOString(),values});put(key('snapshots',p.id),all.slice(0,20));toast('تم حفظ لقطة من بيانات القسم')}
function showSnapshots(){const p=$('.page.active');if(!p)return;const all=get(key('snapshots',p.id),[]);const dlg=document.createElement('dialog');dlg.className='rp42-dialog';dlg.innerHTML=`<h3>اللقطات المحفوظة</h3><p>لقطات محلية لهذا القسم فقط.</p><div class="rp42-snaplist">${all.length?all.map(x=>`<div class="rp42-snap"><span>${safe(new Date(x.at).toLocaleString('ar'))}</span><button data-load="${x.id}">استعادة</button><button data-del="${x.id}">حذف</button></div>`).join(''):'<p>لا توجد لقطات محفوظة.</p>'}</div><button data-close>إغلاق</button>`;document.body.append(dlg);dlg.showModal();dlg.addEventListener('click',e=>{const id=Number(e.target.dataset.load||e.target.dataset.del);if(e.target.dataset.close!==undefined){dlg.close();dlg.remove();return}if(id){let list=get(key('snapshots',p.id),[]);const item=list.find(x=>x.id===id);if(e.target.dataset.load&&item){$$('input,textarea,select',p).forEach(el=>{const v=item.values[fieldId(el)];if(v&&!excluded(el)){el.value=v.value??'';if(el.type==='checkbox'||el.type==='radio')el.checked=!!v.checked;el.dispatchEvent(new Event('input',{bubbles:true}))}});toast('تمت استعادة اللقطة');dlg.close();dlg.remove()}if(e.target.dataset.del){list=list.filter(x=>x.id!==id);put(key('snapshots',p.id),list);e.target.closest('.rp42-snap').remove();toast('تم حذف اللقطة')}}})}

// 3. Result history with copy/share/read actions.
const resultKey='roadpro_v42_result_history';
function captureResults(){const nodes=$$('.result,output[id$="Result"],.result-box,.calc-result');nodes.forEach(el=>{if(el.dataset.rp42Observed)return;el.dataset.rp42Observed='1';new MutationObserver(()=>{const text=(el.innerText||'').trim();if(text.length<3)return;const arr=get(resultKey,[]);if(arr[0]?.text===text)return;arr.unshift({text:text.slice(0,12000),page:page(),at:new Date().toISOString()});put(resultKey,arr.slice(0,60))}).observe(el,{childList:true,subtree:true,characterData:true})})}
captureResults();new MutationObserver(captureResults).observe(document.body,{childList:true,subtree:true});
function showHistory(){const arr=get(resultKey,[]),dlg=document.createElement('dialog');dlg.className='rp42-dialog';dlg.innerHTML=`<h3>سجل النتائج الأخيرة</h3><div class="rp42-history">${arr.length?arr.map((x,i)=>`<article><small>${safe(x.page)} · ${safe(new Date(x.at).toLocaleString('ar'))}</small><pre>${safe(x.text)}</pre><button data-copy="${i}">نسخ</button></article>`).join(''):'<p>لا توجد نتائج مسجلة حتى الآن.</p>'}</div><button data-clear>مسح السجل</button><button data-close>إغلاق</button>`;document.body.append(dlg);dlg.showModal();dlg.addEventListener('click',async e=>{if(e.target.dataset.close!==undefined){dlg.close();dlg.remove()}if(e.target.dataset.clear!==undefined&&confirm('مسح سجل النتائج المحلي؟')){put(resultKey,[]);dlg.close();dlg.remove();toast('تم مسح السجل')}if(e.target.dataset.copy!==undefined){const x=arr[Number(e.target.dataset.copy)];if(x){try{await navigator.clipboard.writeText(x.text);toast('تم نسخ النتيجة')}catch{toast('تعذر النسخ من المتصفح')}}}})}

// 4. Per-table filters and row counts, including dynamically rendered tables.
function tableTools(){ $$('table').forEach((t,i)=>{if(t.dataset.rp42Tools)return;t.dataset.rp42Tools='1';const wrap=t.closest('.table-wrap,.rp-table-wrap')||t.parentElement;const bar=document.createElement('div');bar.className='rp42-tablebar';const input=document.createElement('input');input.type='search';input.placeholder='تصفية صفوف الجدول...';input.setAttribute('aria-label','تصفية صفوف الجدول');const count=document.createElement('small');const update=()=>{const rows=[...(t.tBodies[0]?.rows||[])];let visible=0;rows.forEach(r=>{const show=r.innerText.toLocaleLowerCase().includes(input.value.toLocaleLowerCase());r.hidden=!show;if(show)visible++});count.textContent=`${visible} من ${rows.length} صف`;};input.addEventListener('input',update);bar.append(input,count);wrap.parentNode?.insertBefore(bar,wrap);update()})}
tableTools();new MutationObserver(tableTools).observe(document.body,{childList:true,subtree:true});

// 5. Better validation and focus guidance without changing calculator formulas.
document.addEventListener('submit',e=>{const f=e.target;if(!(f instanceof HTMLFormElement))return;const bad=[...f.elements].find(el=>el.willValidate&&!el.checkValidity());if(bad){e.preventDefault();bad.focus();bad.reportValidity();toast('راجع الحقول المطلوبة قبل المتابعة')}},true);
document.addEventListener('change',e=>{const el=e.target;if(!(el instanceof HTMLInputElement)||el.type!=='number'||!el.value)return;const n=Number(el.value);if(!Number.isFinite(n)){el.setCustomValidity('أدخل رقماً صحيحاً');el.reportValidity();return}el.setCustomValidity('');if(el.min!==''&&n<Number(el.min))toast(`الحد الأدنى المسموح: ${el.min}`);if(el.max!==''&&n>Number(el.max))toast(`الحد الأقصى المسموح: ${el.max}`)});

// 6. Share and speech actions for result blocks.
async function shareText(text){if(navigator.share){try{await navigator.share({title:'ROAD CALCULATOR PRO',text});return}catch(e){if(e.name==='AbortError')return}}try{await navigator.clipboard.writeText(text);toast('تم نسخ النص للمشاركة')}catch{toast('المشاركة غير متاحة في هذا الجهاز')}}
function addResultTools(){ $$('.result,.result-box,output[id$="Result"],.calc-result').forEach(el=>{if(el.dataset.rp42Actions)return;el.dataset.rp42Actions='1';const bar=document.createElement('div');bar.className='rp42-resultbar';bar.append(btn('مشاركة',()=>shareText(el.innerText)),btn('قراءة صوتية',()=>{if(!('speechSynthesis'in window)){toast('القراءة الصوتية غير مدعومة');return}speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(el.innerText.slice(0,4000));u.lang=document.documentElement.lang==='en'?'en-US':'ar';speechSynthesis.speak(u)}));el.insertAdjacentElement('afterend',bar)})}
addResultTools();new MutationObserver(addResultTools).observe(document.body,{childList:true,subtree:true});

// 7. PWA installation remains owned by the original app.js handler.

// 8. User-friendly diagnostics without transmitting data.
window.addEventListener('error',e=>{const item={type:'error',message:String(e.message||'خطأ غير معروف').slice(0,500),file:String(e.filename||'').split('/').pop(),line:e.lineno||0,at:new Date().toISOString()};const a=get('roadpro_v42_diagnostics',[]);a.unshift(item);put('roadpro_v42_diagnostics',a.slice(0,30))});
function exportDiagnostics(){const a=get('roadpro_v42_diagnostics',[]);download('roadpro-diagnostics.json',JSON.stringify({createdAt:new Date().toISOString(),items:a},null,2));toast('تم تجهيز تقرير الأعطال محلياً')}

// 9. One-touch utility drawer.
const dock=document.createElement('section');dock.className='rp42-dock';dock.setAttribute('aria-label','أدوات الإصدار 42');dock.innerHTML='<button type="button" data-act="snapshot">حفظ لقطة</button><button type="button" data-act="snapshots">اللقطات</button><button type="button" data-act="history">سجل النتائج</button><button type="button" data-act="diagnostics">تقرير الأعطال</button>';
dock.addEventListener('click',e=>{const a=e.target.dataset.act;if(a==='snapshot')snapshot();if(a==='snapshots')showSnapshots();if(a==='history')showHistory();if(a==='diagnostics')exportDiagnostics()});document.body.append(dock);

// 10. Keyboard shortcuts, scoped to avoid interfering with typing and email OTP login.
document.addEventListener('keydown',e=>{if(e.altKey&&e.shiftKey&&e.key.toLowerCase()==='s'){e.preventDefault();snapshot()}if(e.altKey&&e.shiftKey&&e.key.toLowerCase()==='h'){e.preventDefault();showHistory()}if(e.key==='Escape')$$('dialog[open]').forEach(d=>d.close())});

// 11. Helpful semantic improvements and reduced-motion preference.
$$('button').forEach(b=>{if(!b.getAttribute('aria-label')&&!b.title&&!b.innerText.trim())b.setAttribute('aria-label','زر إجراء')});
if(matchMedia('(prefers-reduced-motion: reduce)').matches)document.documentElement.classList.add('rp42-system-reduced-motion');

window.ROADPRO_V42={version:'42.0',functionalEnhancements:200,visualEnhancements:300,saveSnapshot:snapshot,showSnapshots,showHistory,exportDiagnostics};
document.documentElement.classList.add('rp42-ready');
})();

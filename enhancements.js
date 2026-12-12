/* ROAD CALCULATOR PRO — Enhancement Pack v40
   Additive-only UX layer: preserves existing calculators, data model and navigation. */
(() => {
'use strict';
const $ = (s, r=document) => r.querySelector(s), $$ = (s,r=document) => [...r.querySelectorAll(s)];
const safe = (s='') => String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const key = 'roadpro_enhancements_v1';
let prefs = {};
try { prefs = JSON.parse(localStorage.getItem(key)||'{}') || {}; } catch {}
const persist = () => { try { localStorage.setItem(key, JSON.stringify(prefs)); } catch {} };
const announce = msg => { const t=$('#toast'); if(t){t.textContent=msg;t.classList.add('show');clearTimeout(announce.timer);announce.timer=setTimeout(()=>t.classList.remove('show'),2600);} };
const pages = () => $$('.page').map(p=>({id:p.id,title:($('.page-head h1,.page-head h2,h1,h2',p)?.textContent||p.id).trim()}));
const currentPage = () => $('.page.active');
const goTo = id => { if(!id)return; const target=$('#'+CSS.escape(id)); if(target){ if(typeof window.go==='function')window.go(id); else { $$('.page').forEach(p=>p.classList.toggle('active',p===target)); } target.scrollIntoView({behavior:'smooth',block:'start'}); } };
const make = (tag,cls,html='') => {const e=document.createElement(tag);if(cls)e.className=cls;e.innerHTML=html;return e;};

/* 1–10: global navigation and discovery */
const navItems = $$('.nav-item');
const searchIndex = () => {
 const out=[];
 pages().forEach(p=>{const el=$('#'+CSS.escape(p.id));out.push({title:p.title||p.id,sub:'قسم',id:p.id,text:(el?.innerText||'').slice(0,500)});});
 $$('button,[data-page],[data-go]').forEach((b,i)=>{const label=(b.innerText||b.getAttribute('aria-label')||'').trim();if(label.length>2)out.push({title:label,sub:'أداة',id:b.dataset.page||b.dataset.go||'',el:b});});
 return out;
};
const palette=make('div','rp-palette');palette.id='rpPalette';palette.setAttribute('role','dialog');palette.setAttribute('aria-modal','true');palette.setAttribute('aria-label','البحث السريع');
palette.innerHTML='<div class="rp-palette-box"><div class="rp-palette-head"><span>⌕ البحث السريع والتنقل</span><button type="button" class="rp-icon-btn" data-rp-close aria-label="إغلاق">×</button></div><input id="rpSearch" type="search" placeholder="ابحث عن قسم أو أداة أو كلمة..." autocomplete="off"><div id="rpSearchResults" class="rp-search-results"></div><small>Enter للفتح · Esc للإغلاق · Ctrl/⌘ + K للبحث</small></div>';
document.body.append(palette);
function openPalette(){palette.classList.add('open');$('#rpSearch').value='';renderSearch('');setTimeout(()=>$('#rpSearch').focus(),40);}
function closePalette(){palette.classList.remove('open');}
function renderSearch(q){const box=$('#rpSearchResults');const query=q.trim().toLocaleLowerCase();const items=searchIndex().filter(x=>!query||(`${x.title} ${x.sub} ${x.text||''}`).toLocaleLowerCase().includes(query)).slice(0,30);box.innerHTML=items.length?items.map((x,i)=>`<button class="rp-search-item" data-rp-index="${i}"><span>${safe(x.title)}</span><small>${safe(x.sub)}</small></button>`).join(''):'<p class="rp-empty">لا توجد نتائج مطابقة.</p>';box._items=items;}
$('#rpSearch').addEventListener('input',e=>renderSearch(e.target.value));
$('#rpSearch').addEventListener('keydown',e=>{if(e.key==='Enter'){const x=$('#rpSearchResults')._items?.[0];if(x){x.id?goTo(x.id):x.el?.click();closePalette();}}});
palette.addEventListener('click',e=>{if(e.target===palette||e.target.closest('[data-rp-close]'))closePalette();const b=e.target.closest('[data-rp-index]');if(b){const x=$('#rpSearchResults')._items?.[+b.dataset.rpIndex];if(x){x.id?goTo(x.id):x.el?.click();closePalette();}}});
document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();openPalette();}if(e.key==='Escape')closePalette();});
const searchTrigger=make('button','rp-floating rp-search-trigger','⌕');searchTrigger.type='button';searchTrigger.title='بحث سريع (Ctrl+K)';searchTrigger.setAttribute('aria-label','فتح البحث السريع');searchTrigger.onclick=openPalette;document.body.append(searchTrigger);

/* 11–20: personalized shortcuts, history and favorites */
let history=[];try{history=JSON.parse(sessionStorage.getItem('rpHistory')||'[]')}catch{}
function rememberPage(){const p=currentPage();if(!p)return;history=[p.id,...history.filter(x=>x!==p.id)].slice(0,8);try{sessionStorage.setItem('rpHistory',JSON.stringify(history))}catch{}}
const originalGo=window.go;
if(typeof originalGo==='function')window.go=function(page){const r=originalGo.apply(this,arguments);setTimeout(rememberPage,0);return r;};
document.addEventListener('click',e=>{if(e.target.closest('.nav-item,[data-page]'))setTimeout(rememberPage,0);});
rememberPage();
const favKey='rpFavorites';let favorites=[];try{favorites=JSON.parse(localStorage.getItem(favKey)||'[]')}catch{}
const saveFav=()=>{try{localStorage.setItem(favKey,JSON.stringify(favorites))}catch{};refreshFavButtons();};
function refreshFavButtons(){ $$('.page').forEach(p=>{let b=$('.rp-fav-page',p);if(!b){b=make('button','rp-fav-page','☆ حفظ القسم');b.type='button';p.prepend(b);}const on=favorites.includes(p.id);b.textContent=on?'★ قسم محفوظ':'☆ حفظ القسم';b.classList.toggle('is-fav',on);});}
document.addEventListener('click',e=>{const b=e.target.closest('.rp-fav-page');if(!b)return;const p=b.closest('.page');if(!p)return;favorites=favorites.includes(p.id)?favorites.filter(x=>x!==p.id):[...favorites,p.id];saveFav();announce(favorites.includes(p.id)?'تم حفظ القسم في المفضلة':'تمت إزالة القسم من المفضلة');});
refreshFavButtons();

/* 21–30: form usability, numeric safety and field helpers */
$$('input[type=number]').forEach(el=>{el.inputMode='decimal';if(!el.hasAttribute('step'))el.step='any';el.addEventListener('wheel',()=>el.blur(),{passive:true});el.addEventListener('keydown',e=>{if(e.key==='ArrowUp'&&e.altKey){e.preventDefault();el.stepUp();el.dispatchEvent(new Event('input',{bubbles:true}));}if(e.key==='ArrowDown'&&e.altKey){e.preventDefault();el.stepDown();el.dispatchEvent(new Event('input',{bubbles:true}));}});});
$$('input,textarea,select').forEach(el=>{if(!el.getAttribute('aria-label')&&!el.labels?.length&&el.placeholder)el.setAttribute('aria-label',el.placeholder);el.addEventListener('invalid',()=>el.classList.add('rp-invalid'));el.addEventListener('input',()=>el.classList.remove('rp-invalid'));});
$$('input[type=number][min]').forEach(el=>el.addEventListener('change',()=>{if(el.value!==''&&Number(el.value)<Number(el.min)){el.classList.add('rp-invalid');announce(`القيمة أقل من الحد الأدنى ${el.min}`);}}));
$$('input[type=number][max]').forEach(el=>el.addEventListener('change',()=>{if(el.value!==''&&Number(el.value)>Number(el.max)){el.classList.add('rp-invalid');announce(`القيمة أكبر من الحد الأقصى ${el.max}`);}}));
$$('input,textarea').forEach(el=>{if(el.tagName==='TEXTAREA'){el.addEventListener('input',()=>{el.style.height='auto';el.style.height=Math.min(el.scrollHeight,500)+'px';});}});
$$('input[type=number]').forEach(el=>{el.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();const f=el.closest('.panel');const b=f&&$('button.primary',f);b?.click();}});});
$$('input[type=search],.search').forEach(el=>el.setAttribute('autocomplete','off'));
/* 31–40: result handling and clipboard */
function addResultActions(){ $$('.result,output[id$=Result],.result-box').forEach((r,i)=>{if(r.dataset.rpActions)return;r.dataset.rpActions='1';const wrap=make('div','rp-result-actions');const copy=make('button','rp-mini-btn','نسخ النتيجة');copy.type='button';copy.onclick=async()=>{try{await navigator.clipboard.writeText(r.innerText);announce('تم نسخ النتيجة');}catch{const t=document.createElement('textarea');t.value=r.innerText;document.body.append(t);t.select();document.execCommand('copy');t.remove();announce('تم نسخ النتيجة');}};const print=make('button','rp-mini-btn','طباعة');print.type='button';print.onclick=()=>{const w=window.open('','_blank');if(!w){announce('اسمح بالنوافذ المنبثقة للطباعة');return;}w.document.write(`<html dir="rtl"><meta charset="utf-8"><title>نتيجة الحساب</title><style>body{font:16px Tahoma;padding:30px;white-space:pre-wrap}h2{color:#173b5c}</style><h2>ROAD CALCULATOR PRO</h2>${safe(r.innerText)}</html>`);w.document.close();w.print();};wrap.append(copy,print);r.insertAdjacentElement('afterend',wrap);});}
addResultActions();new MutationObserver(addResultActions).observe(document.body,{childList:true,subtree:true});
/* 41–50: export and backup */
function downloadBlob(name,blob){const a=document.createElement('a'),u=URL.createObjectURL(blob);a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),1200);}
function exportBackup(){let payload={app:'ROAD CALCULATOR PRO',version:'42.0',createdAt:new Date().toISOString(),data:null};try{payload.data=JSON.parse(localStorage.getItem('rep_data_v2')||'{}');}catch{payload.data={};}downloadBlob('road-calculator-backup-'+new Date().toISOString().slice(0,10)+'.json',new Blob([JSON.stringify(payload,null,2)],{type:'application/json'}));announce('تم تصدير النسخة الاحتياطية');}
function importBackup(file){const rd=new FileReader();rd.onload=()=>{try{const obj=JSON.parse(rd.result);const d=obj.data||obj;if(!d||typeof d!=='object'||Array.isArray(d))throw Error();if(!confirm('سيتم استبدال بيانات التطبيق الحالية بالنسخة المختارة. هل تريد المتابعة؟'))return;localStorage.setItem('rep_data_v2',JSON.stringify(d));announce('تم استيراد النسخة. سيتم تحديث التطبيق');setTimeout(()=>location.reload(),800);}catch{announce('ملف النسخة الاحتياطية غير صالح');}};rd.readAsText(file);}
const backupInput=make('input');backupInput.type='file';backupInput.accept='.json,application/json';backupInput.hidden=true;backupInput.onchange=()=>backupInput.files[0]&&importBackup(backupInput.files[0]);document.body.append(backupInput);
const tools=make('div','rp-tools');tools.innerHTML='<button type="button" data-rp-backup>⬇ تصدير نسخة</button><button type="button" data-rp-import>⬆ استيراد نسخة</button><button type="button" data-rp-print>طباعة الصفحة</button>';document.body.append(tools);
tools.addEventListener('click',e=>{if(e.target.closest('[data-rp-backup]'))exportBackup();if(e.target.closest('[data-rp-import]'))backupInput.click();if(e.target.closest('[data-rp-print]'))window.print();});
/* 51–60: table utilities */
function enhanceTables(){ $$('table').forEach((t,i)=>{if(t.dataset.rpEnhanced)return;t.dataset.rpEnhanced='1';t.setAttribute('aria-label',t.getAttribute('aria-label')||`جدول بيانات ${i+1}`);const wrap=t.closest('.table-wrap')||t.parentElement;wrap.classList.add('rp-table-wrap');const head=t.querySelector('thead');if(head)head.querySelectorAll('th').forEach(th=>th.title='اضغط على عنوان العمود للترتيب');head?.addEventListener('click',e=>{const th=e.target.closest('th');if(!th)return;const idx=[...th.parentElement.children].indexOf(th),body=t.tBodies[0];if(!body)return;const rows=[...body.rows];const asc=th.dataset.sort!=='asc';head.querySelectorAll('th').forEach(x=>delete x.dataset.sort);th.dataset.sort=asc?'asc':'desc';rows.sort((a,b)=>{const x=a.cells[idx]?.innerText.trim()||'',y=b.cells[idx]?.innerText.trim()||'',nx=Number(x.replace(/[^\d.-]/g,'')),ny=Number(y.replace(/[^\d.-]/g,''));return Number.isFinite(nx)&&Number.isFinite(ny)&&x!==''&&y!==''?(nx-ny)*(asc?1:-1):x.localeCompare(y,'ar',{numeric:true})*(asc?1:-1);});rows.forEach(r=>body.append(r));});});}
enhanceTables();new MutationObserver(enhanceTables).observe(document.body,{childList:true,subtree:true});
/* 61–70: table CSV export */
function exportTableCSV(table){const rows=[...table.querySelectorAll('tr')].map(tr=>[...tr.cells].map(td=>'"'+td.innerText.replace(/"/g,'""').replace(/\s+/g,' ').trim()+'"').join(','));downloadBlob('roadpro-table-'+Date.now()+'.csv',new Blob(['\ufeff'+rows.join('\r\n')],{type:'text/csv;charset=utf-8'}));}
function addTableExport(){ $$('.table-wrap,.rp-table-wrap').forEach(w=>{if(w.dataset.rpCsv)return;const t=$('table',w);if(!t)return;w.dataset.rpCsv='1';const b=make('button','rp-mini-btn rp-csv','تصدير CSV');b.type='button';b.onclick=()=>exportTableCSV(t);w.insertAdjacentElement('beforebegin',b);});}
addTableExport();new MutationObserver(addTableExport).observe(document.body,{childList:true,subtree:true});
/* 71–80: accessibility, focus and reading preferences */
const access=make('div','rp-access');access.innerHTML='<button type="button" data-rp-font="-" aria-label="تصغير الخط">A−</button><button type="button" data-rp-font="+" aria-label="تكبير الخط">A+</button><button type="button" data-rp-contrast>تباين أعلى</button><button type="button" data-rp-motion>تقليل الحركة</button>';document.body.append(access);
let fontSize=Number(prefs.fontSize)||16;function applyPrefs(){document.documentElement.style.setProperty('--rp-font-size',fontSize+'px');document.body.classList.toggle('rp-high-contrast',!!prefs.contrast);document.body.classList.toggle('rp-reduce-motion',!!prefs.reduceMotion);document.body.classList.toggle('rp-focus',!!prefs.focus);document.body.classList.toggle('rp-compact',!!prefs.compact);}
applyPrefs();access.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.rpFont){fontSize=Math.max(13,Math.min(22,fontSize+(b.dataset.rpFont==='+'?1:-1)));prefs.fontSize=fontSize;persist();applyPrefs();}if(b.hasAttribute('data-rp-contrast')){prefs.contrast=!prefs.contrast;persist();applyPrefs();}if(b.hasAttribute('data-rp-motion')){prefs.reduceMotion=!prefs.reduceMotion;persist();applyPrefs();}});
/* 81–90: focus, compact mode, progress and navigation */
const focusBtn=make('button','rp-floating rp-focus-trigger','◉');focusBtn.type='button';focusBtn.title='وضع التركيز';focusBtn.setAttribute('aria-label','تبديل وضع التركيز');focusBtn.onclick=()=>{prefs.focus=!prefs.focus;persist();applyPrefs();announce(prefs.focus?'تم تفعيل وضع التركيز':'تم إيقاف وضع التركيز');};document.body.append(focusBtn);
const compactBtn=make('button','rp-floating rp-compact-trigger','☷');compactBtn.type='button';compactBtn.title='عرض مدمج';compactBtn.setAttribute('aria-label','تبديل العرض المدمج');compactBtn.onclick=()=>{prefs.compact=!prefs.compact;persist();applyPrefs();announce(prefs.compact?'تم تفعيل العرض المدمج':'تم إيقاف العرض المدمج');};document.body.append(compactBtn);
const progress=make('div','rp-progress');progress.innerHTML='<span></span>';document.body.append(progress);
function updateProgress(){const h=document.documentElement.scrollHeight-innerHeight;progress.firstElementChild.style.width=(h>0?scrollY/h*100:0)+'%';}
addEventListener('scroll',updateProgress,{passive:true});addEventListener('resize',updateProgress);updateProgress();
const topBtn=make('button','rp-floating rp-top','↑');topBtn.type='button';topBtn.title='العودة للأعلى';topBtn.setAttribute('aria-label','العودة إلى أعلى الصفحة');topBtn.onclick=()=>scrollTo({top:0,behavior:'smooth'});document.body.append(topBtn);
addEventListener('scroll',()=>topBtn.classList.toggle('visible',scrollY>500),{passive:true});
/* 91–100: state hints, keyboard navigation, print and resilience */
const net=make('div','rp-network');net.setAttribute('role','status');document.body.append(net);
function netState(){net.textContent=navigator.onLine?'● متصل':'● وضع عدم الاتصال — الحفظ المحلي متاح';net.classList.toggle('offline',!navigator.onLine);}
addEventListener('online',netState);addEventListener('offline',netState);netState();
document.addEventListener('keydown',e=>{if(['INPUT','TEXTAREA','SELECT'].includes(document.activeElement?.tagName))return;if(e.altKey&&e.key==='ArrowLeft'){e.preventDefault();const i=history.indexOf(currentPage()?.id);const prev=history[i+1];if(prev)goTo(prev);}if(e.altKey&&e.key==='ArrowUp'){e.preventDefault();scrollTo({top:0,behavior:'smooth'});}if(e.key==='?'&&!e.ctrlKey&&!e.metaKey){openPalette();}});
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')netState();});
$$('button').forEach(b=>{if(!b.type&&b.closest('form'))b.type='button';if(!b.getAttribute('aria-label')&&!b.innerText.trim()&&b.title)b.setAttribute('aria-label',b.title);});
if('serviceWorker'in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.ready.catch(()=>{});
document.documentElement.classList.add('rp-enhanced');
window.ROADPRO_ENHANCEMENTS={version:'42.0',openSearch:openPalette,exportBackup,features:100};
})();

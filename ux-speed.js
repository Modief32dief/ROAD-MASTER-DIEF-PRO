/* V55 Speed UX: recent pages, favorites, compact mobile dock and command shortcuts. */
(()=>{
 'use strict';
 const RECENT_KEY='roadpro_recent_pages_v55';
 const FAV_KEY='roadpro_favorite_pages_v55';
 const $=(s,r=document)=>r.querySelector(s);
 const $$=(s,r=document)=>Array.from(r.querySelectorAll(s));
 const nav=$('#nav'), home=$('#home'), search=$('#moduleSearch');
 if(!nav||!home)return;
 const titleFor=id=>{
  const page=$(`#${CSS.escape(id)}`);
  return $('.page-head h1',page)?.textContent.trim()||$('.hero h1',page)?.textContent.trim()||$('.nav-item[data-page="'+id+'"] span')?.textContent.trim()||id;
 };
 const read=(key,fallback=[])=>{try{const value=JSON.parse(localStorage.getItem(key)||'null');return Array.isArray(value)?value:fallback}catch(_){return fallback}};
 const write=(key,value)=>{try{localStorage.setItem(key,JSON.stringify(value))}catch(_){/* private mode or storage full: navigation still works */}};
 let recent=read(RECENT_KEY).filter(id=>$('#'+CSS.escape(id)+'.page'));
 let favorites=read(FAV_KEY).filter(id=>$('#'+CSS.escape(id)+'.page'));
 const pageIds=()=>$$('.page').map(p=>p.id);
 function renderHome(){
  let box=$('#v55QuickAccess');
  if(!box){box=document.createElement('section');box.id='v55QuickAccess';box.className='v55-quick-access panel';const workflow=$('.home-workflow',home);(workflow||$('.hero',home)||home).insertAdjacentElement('afterend',box)}
  box.replaceChildren();
  const heading=document.createElement('div');heading.className='v55-quick-heading';
  const h=document.createElement('h2');h.textContent='وصول أسرع لأقسامك';
  const hint=document.createElement('small');hint.textContent='آخر الأقسام التي فتحتها والمفضلة تظهر هنا تلقائياً.';heading.append(h,hint);box.append(heading);
  const groups=[['المفضلة ★',favorites],['آخر ما استخدمت',recent]];
  groups.forEach(([label,ids])=>{
   const section=document.createElement('div');section.className='v55-shortcut-group';
   const title=document.createElement('b');title.textContent=label;section.append(title);
   const row=document.createElement('div');row.className='v55-shortcut-row';
   const unique=[...new Set(ids)].filter(id=>pageIds().includes(id)).slice(0,6);
   if(!unique.length){const empty=document.createElement('small');empty.className='v55-empty';empty.textContent=label.startsWith('المفضلة')?'اضغط ☆ بجوار أي قسم لإضافته هنا.':'الأقسام التي تستخدمها ستظهر هنا.';row.append(empty)}
   unique.forEach(id=>{const button=document.createElement('button');button.type='button';button.className='v55-shortcut';button.dataset.go=id;button.textContent=titleFor(id);row.append(button)});
   section.append(row);box.append(section);
  });
 }
 function updateFavoriteButtons(){
  $$('.nav-item[data-page]',nav).forEach(button=>{
   const id=button.dataset.page;if(!id||!$('#'+CSS.escape(id)+'.page'))return;
   let star=$('.v55-fav-toggle',button);
   if(!star){
    // Keep the navigation item as the only interactive element; a nested button
    // inside a button is invalid HTML and unreliable for assistive technology.
    star=document.createElement('span');star.className='v55-fav-toggle';star.setAttribute('aria-hidden','true');button.append(star);
   }
   const active=favorites.includes(id);star.textContent=active?'★':'☆';
   button.title=(button.querySelector('span:not(.v55-fav-toggle)')?.textContent||id)+(active?' — اضغط على النجمة لإزالة المفضلة':' — اضغط على النجمة لإضافة للمفضلة');
   button.dataset.favorite=String(active);
  });
 }
 function toggleFavorite(button,event){
  if(!button)return;event.preventDefault();event.stopPropagation();
  const id=button.dataset.page;if(!id)return;
  favorites=favorites.includes(id)?favorites.filter(x=>x!==id):[id,...favorites].slice(0,12);
  write(FAV_KEY,favorites);updateFavoriteButtons();renderHome();
 }
 nav.addEventListener('click',event=>{
  const item=event.target.closest('.nav-item[data-page]');
  if(item&&event.target.closest('.v55-fav-toggle'))toggleFavorite(item,event);
 });
 nav.addEventListener('keydown',event=>{
  const item=event.target.closest('.nav-item[data-page]');
  if(item&&event.shiftKey&&event.key.toLowerCase()==='f')toggleFavorite(item,event);
 });
 // Validate destinations before changing the active page, and track only real page changes.
 if(typeof window.go==='function'&&!window.go.__v56Wrapped){
  const original=window.go;
  const wrapped=function(page){
   const id=page==='interlock'?'quantity':page;
   if(!pageIds().includes(id))return false;
   const result=original.apply(this,arguments);
   if($('.page.active')?.id===id){recent=[id,...recent.filter(x=>x!==id)].slice(0,8);write(RECENT_KEY,recent);renderHome();}
   return result;
  };
  wrapped.__v56Wrapped=true;window.go=wrapped;
 }
 const dock=document.createElement('nav');dock.className='v55-mobile-dock';dock.setAttribute('aria-label','اختصارات مهندس الموقع');
 const dockItems=[['home','⌂','الرئيسية'],['daily','▤','التقرير'],['quantity','▦','الكميات'],['tests','🧪','الاختبارات'],['__search','⌕','بحث']];
 dockItems.forEach(([id,icon,label])=>{const b=document.createElement('button');b.type='button';b.className='v55-dock-button';b.dataset.dock=id;b.innerHTML='<span aria-hidden="true"></span><small></small>';$('.v55-dock-button span',b).textContent=icon;$('.v55-dock-button small',b).textContent=label;b.addEventListener('click',()=>{if(id==='__search'){search?.focus();search?.scrollIntoView({behavior:'auto',block:'center'});return}window.go?.(id)});dock.append(b)});
 document.body.append(dock);
 function syncDock(){const active=$('.page.active')?.id;$$('.v55-dock-button',dock).forEach(b=>{const selected=b.dataset.dock===active;b.classList.toggle('active',selected);if(selected)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')})}
 const observer=new MutationObserver(syncDock);$$('.page').forEach(p=>observer.observe(p,{attributes:true,attributeFilter:['class']}));
 // Ctrl/Cmd+K opens search. Existing slash shortcut remains supported.
 document.addEventListener('keydown',event=>{
  if((event.ctrlKey||event.metaKey)&&event.key.toLowerCase()==='k'){event.preventDefault();search?.focus();search?.select()}
  if(event.altKey&&['1','2','3','4'].includes(event.key)){const ids=['daily','quantity','tests','survey'];window.go?.(ids[Number(event.key)-1])}
 });
 updateFavoriteButtons();renderHome();syncDock();
})();

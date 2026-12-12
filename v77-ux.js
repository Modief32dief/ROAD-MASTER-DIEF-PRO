/* V77 — clearer section navigation and easier field entry. */
(()=>{
 'use strict';
 const $=(s,r=document)=>r.querySelector(s);
 const $$=(s,r=document)=>Array.from(r.querySelectorAll(s));
 const nav=$('#nav');
 if(nav&&!nav.dataset.v77Accordion){
  const headings=$$('.nav-group-title',nav);
  headings.forEach((heading,index)=>{
   const button=document.createElement('button');
   button.type='button';button.className='v77-nav-heading';
   button.setAttribute('aria-expanded',String(index===0));
   const title=document.createElement('span');title.textContent=heading.textContent;
   const icon=document.createElement('span');icon.className='v77-nav-chevron';icon.setAttribute('aria-hidden','true');icon.textContent='⌄';
   button.append(title,icon);heading.replaceWith(button);
   const members=[];let next=button.nextElementSibling;
   while(next&&!next.classList.contains('v77-nav-heading')){if(next.classList.contains('nav-item'))members.push(next);next=next.nextElementSibling}
   const setOpen=open=>{button.setAttribute('aria-expanded',String(open));members.forEach(item=>{item.hidden=!open})};
   button.addEventListener('click',()=>setOpen(button.getAttribute('aria-expanded')!=='true'));
   setOpen(index===0);
   button._v77SetOpen=setOpen;button._v77Members=members;
  });
  const expandActive=()=>{
   const active=$('.nav-item.active',nav);
   if(!active)return;
   const group=$$('.v77-nav-heading',nav).find(h=>h._v77Members?.includes(active));
   group?._v77SetOpen(true);
  };
  nav.addEventListener('click',event=>{if(event.target.closest('.nav-item'))expandActive()});
  document.addEventListener('keydown',event=>{if(event.key==='Escape')$$('.v77-nav-heading[aria-expanded="true"]',nav).forEach(h=>h._v77SetOpen(false))});
  nav.dataset.v77Accordion='1';
 }
 // Better mobile keyboard and numeric entry without changing calculation logic.
 const prepareFields=root=>{
  $$('input[type="number"]',root).forEach(input=>{
   if(!input.hasAttribute('inputmode'))input.setAttribute('inputmode','decimal');
   if(!input.hasAttribute('step'))input.setAttribute('step','any');
   input.setAttribute('autocomplete','off');
  });
  $$('label',root).forEach(label=>{
   const control=$('input,select,textarea',label);
   if(!control||control.type==='hidden'||control.type==='submit')return;
   label.classList.toggle('v77-required-field',!!control.required);
  });
 };
 prepareFields(document);
 const observer=new MutationObserver(records=>records.forEach(record=>record.addedNodes.forEach(node=>{if(node.nodeType===1)prepareFields(node)})));
 observer.observe(document.documentElement,{childList:true,subtree:true});
 // Keep the active form field visible above the mobile keyboard.
 document.addEventListener('focusin',event=>{
  const control=event.target;
  if(!control.matches?.('input,select,textarea'))return;
  const label=control.closest('label');
  label?.classList.add('v77-field-focused');
 });
 document.addEventListener('focusout',event=>event.target.closest?.('label')?.classList.remove('v77-field-focused'));
 document.addEventListener('invalid',event=>{
  const field=event.target;
  field.classList.add('v77-invalid-field');
  setTimeout(()=>field.classList.remove('v77-invalid-field'),1800);
 },true);
})();

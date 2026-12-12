/* V54 Arabic-first usability layer: plain-language guidance and priority navigation. */
(()=>{
 'use strict';
 const $=(s,r=document)=>r.querySelector(s);
 const $$=(s,r=document)=>Array.from(r.querySelectorAll(s));
 const helpRules=[
  [/مشروع|اسم المشروع/,'اكتب اسم المشروع الذي ستُحفظ البيانات باسمه حتى يسهل الرجوع إليها.'],
  [/محطة|chainage|station/,'اكتب رقم المحطة كما هو موضح في اللوحات، مثل 12+400.'],
  [/طول|length/,'أدخل الطول بالمتر ما لم تُذكر وحدة مختلفة بجوار الخانة.'],
  [/عرض|width/,'أدخل العرض بالمتر، وراجع أنه عرض الجزء المنفذ فعلياً.'],
  [/سمك|سماكة|عمق|thick|depth/,'أدخل السمك أو العمق بالوحدة المكتوبة بجوار الخانة، وانتبه للتحويل بين مم وسم وم.'],
  [/مساحة|area/,'أدخل المساحة بالمتر المربع (م²).'],
  [/حجم|volume/,'أدخل الحجم بالمتر المكعب (م³)، أو الأبعاد التي سيُحسب منها الحجم.'],
  [/كثافة|density/,'أدخل الكثافة من نتائج الاختبار أو اعتماد المواد، ولا تستخدم قيمة تخمينية للمستخلص.'],
  [/هالك|فاقد|waste/,'أدخل نسبة الزيادة المتوقعة بالمئة (%) وفق طريقة التنفيذ والمشروع.'],
  [/سعر|تكلفة|price|cost/,'أدخل سعر الوحدة حسب عرض السعر أو العقد، وحدد العملة إن لزم.'],
  [/كمية|عدد|count|quantity/,'أدخل الكمية أو العدد المطلوب، وتأكد من اختيار وحدة القياس الصحيحة.'],
  [/تاريخ|موعد|date/,'اختر التاريخ المطلوب؛ راجع ترتيب البداية والنهاية قبل الحفظ.'],
  [/ملاحظة|وصف|تفاصيل|notes/,'اكتب وصفاً مختصراً وواضحاً، وأضف رقم المحطة أو مرجع الصورة عند الحاجة.'],
  [/اسم|name/,'اكتب الاسم الذي سيساعدك على تمييز السجل لاحقاً.'],
  [/حالة|status/,'اختر الحالة التي تعبّر عن الوضع الحالي، ثم حدّثها عند حدوث تغيير.'],
  [/مسؤول|مهندس|مستلم|مقاول|owner|contractor/,'اكتب اسم الشخص أو الجهة المسؤولة عن المتابعة والتنفيذ.'],
  [/هاتف|موبايل|تليفون|phone/,'اكتب رقم التواصل مع مفتاح الدولة عند الحاجة، وتأكد من صحته.'],
  [/بريد|email/,'اكتب بريداً إلكترونياً صحيحاً إذا كان التواصل بالبريد مطلوباً.'],
  [/إحداث|خط العرض|خط الطول|latitude|longitude|gps/,'أدخل الإحداثيات من جهاز المساحة أو GPS، وتأكد من نظام الإحداثيات المستخدم.'],
  [/اختبار|test/,'اختر أو اكتب اسم الاختبار كما ورد في خطة الفحص والمواصفات المعتمدة.'],
  [/نتيجة|قراءة|قيمة مقاسة|value/,'أدخل القراءة كما ظهرت في الاختبار، دون تقريب غير مطلوب.'],
  [/وحدة|unit/,'اكتب وحدة القياس المطابقة للقراءة، مثل % أو MPa أو mm.'],
  [/حد أدنى|min/,'أدخل أقل قيمة مسموح بها حسب مواصفة المشروع؛ اتركها فارغة إذا لم ينطبق الحد.'],
  [/حد أعلى|max/,'أدخل أعلى قيمة مسموح بها حسب مواصفة المشروع؛ اتركها فارغة إذا لم ينطبق الحد.'],
  [/مواصفة|مرجع|بند|reference/,'اكتب رقم المواصفة أو بند ITP وإصداره حتى يمكن مراجعة مصدر القبول.'],
  [/طبقة|layer/,'اختر طبقة الطريق المقصودة، ولا تخلط نتائج طبقتين مختلفتين.'],
  [/معدة|آلة|شاحنة|معدات|equipment|machine/,'حدد نوع المعدة أو رقمها كما هو مسجل في المشروع.'],
  [/عامل|عمال|طاقم|crew/,'أدخل عدد الأفراد الموجودين فعلياً في الوردية.'],
  [/وردية|shift/,'اختر الوردية التي نُفذ خلالها العمل: صباحية أو مسائية أو ليلية.'],
  [/مدة|زمن|ساعة|وقت|duration|time/,'أدخل المدة بالساعات أو بالدقائق حسب الوحدة المكتوبة.'],
  [/سرعة|speed/,'أدخل السرعة بالكيلومتر/ساعة إذا لم تُذكر وحدة أخرى.'],
  [/ميل|slope|crossfall/,'أدخل فرق المنسوب والمسافة الأفقية مع توحيد الوحدات قبل الحساب.'],
  [/اتجاه|حارة|lane/,'حدد اتجاه السير أو رقم الحارة لتحديد مكان العمل بدقة.'],
  [/صورة|مرفق|ملف|photo|file/,'اختر صورة أو ملفاً واضحاً مرتبطاً بهذا السجل، وتجنب الملفات غير المتعلقة بالعمل.'],
  [/كمية|معدل|استهلاك|rate/,'أدخل المعدل بوحدته الصحيحة، وراجعه مع المواصفة أو التجربة الحقلية.'],
  [/مخاطر|خطورة|risk/,'صف الخطر ومكانه، ثم حدد شدته وإجراء السيطرة المناسب.']
 ];
 const generic=(el)=>{
  if(el.tagName==='SELECT') return 'اختر أنسب قيمة من القائمة. إذا لم تكن متأكداً، راجع مستندات المشروع قبل الاختيار.';
  if(el.type==='date') return 'حدد التاريخ من التقويم.';
  if(el.type==='number') return 'أدخل رقماً فقط، وانتبه للوحدة والحدود الموضحة بجوار الخانة.';
  if(el.type==='email') return 'أدخل بريداً إلكترونياً صحيحاً.';
  if(el.type==='tel') return 'أدخل رقم هاتف صحيحاً للتواصل.';
  if(el.type==='file') return 'اختر الملف المطلوب من جهازك.';
  if(el.type==='checkbox') return 'فعّل الاختيار إذا كان هذا الشرط متحققاً.';
  return 'اكتب البيانات بوضوح، ثم راجعها قبل الحفظ.';
 };
 function addFieldGuides(root=document){
  const labels=[];
  if(root.matches?.('form label, .fields label, .panel > label')) labels.push(root);
  labels.push(...$$('form label, .fields label, .panel > label',root));
  labels.forEach((label)=>{
   const control=$('input,select,textarea',label);
   if(!control||label.querySelector('.ar-field-help')||control.type==='hidden'||control.type==='submit') return;
   const labelText=(label.childNodes.length?Array.from(label.childNodes).filter(n=>n.nodeType===3).map(n=>n.textContent).join(' '):label.textContent).trim()||label.textContent.trim();
   const key=(labelText+' '+(control.name||'')+' '+(control.id||'')+' '+(control.placeholder||'')).toLowerCase();
   const rule=helpRules.find(([re])=>re.test(key));
   const hint=document.createElement('small'); hint.className='ar-field-help'; hint.textContent=rule?rule[1]:generic(control);
   hint.id=`ar-help-${control.id||Math.random().toString(36).slice(2,9)}`;
   control.setAttribute('aria-describedby',[control.getAttribute('aria-describedby'),hint.id].filter(Boolean).join(' '));
   label.appendChild(hint);
  });
 }
 function orderNavigation(){
  const nav=$('#nav'); if(!nav||nav.dataset.organized==='1')return;
  const groups=[
   ['ابدأ هنا',['home','command-center','project','daily','field-suite','fieldpro','execution','engineering-inspector','governance-pro']],
   ['شغل الموقع والحسابات',['quantity','survey','road-geometry','executive','equipment','fleet','productivity','stock','maintenance-assets']],
   ['المعمل والجودة والسلامة',['tests','lab-advanced','quality','quality-management','geotechnical']],
   ['التصميم والهندسة',['road-design','pavement','hydrology','traffic-engineering','geometry','shapes','tools','engineering-toolbox','environment-materials']],
   ['المكتب الفني وإدارة المشروع',['boq','finance','techoffice','project-controls','commercial-pro','project-controls-pro','smart','intelligence-center']],
   ['المراجع والمساعدة',['library','ai','videos','hr','azkar','settings']]
  ];
  const buttons=new Map();
  $$('.nav-item',nav).forEach(b=>{const id=b.dataset.page;if(!id)return;if(buttons.has(id)){b.remove();return;}buttons.set(id,b)});
  const used=new Set(); const fragment=document.createDocumentFragment();
  groups.forEach(([title,ids])=>{
   const members=ids.map(id=>buttons.get(id)).filter(Boolean); if(!members.length)return;
   const heading=document.createElement('div');heading.className='nav-group-title';heading.textContent=title;fragment.appendChild(heading);
   members.forEach(b=>{fragment.appendChild(b);used.add(b.dataset.page)});
  });
  const leftovers=[...buttons.values()].filter(b=>!used.has(b.dataset.page));
  if(leftovers.length){const heading=document.createElement('div');heading.className='nav-group-title';heading.textContent='أقسام أخرى';fragment.appendChild(heading);leftovers.forEach(b=>fragment.appendChild(b));}
  nav.replaceChildren(fragment);nav.dataset.organized='1';
  const rename={
   'command-center':'لوحة متابعة كل المشروعات','governance-pro':'فريق العمل وتسليم الوردية','quantity':'حساب كميات الطريق','tools':'أدوات سريعة للمهندس','survey':'المساحة ورفع النقاط','road-design':'تصميم الطريق والتصريف','equipment':'المعدات والإنتاج اليومي','finance':'التكاليف والمستخلصات','boq':'جدول الكميات والأسعار','tests':'اختبارات مواد الطريق','quality':'الجودة والسلامة بالموقع','techoffice':'المكتب الفني','project':'المشروعات والمهام','fieldpro':'أدوات مهندس الموقع','daily':'تقرير الموقع اليومي','stock':'المخزون وصيانة المعدات','execution':'خطوات التنفيذ والاستلام','videos':'فيديوهات تعليمية','geometry':'حسابات هندسية عامة','shapes':'الأشكال والمساحات والحجوم','executive':'متابعة القطاعات والمحطات','library':'المكتبة والمراجع الهندسية','smart':'التخطيط والإنتاج','ai':'المساعد الهندسي','pavement':'تصميم طبقات الرصف','hydrology':'تصميم الصرف والعبارات','project-controls':'إدارة المشروع والمكتب الفني','fleet':'تشغيل المعدات والإنتاجية','lab-advanced':'اختبارات المعمل المتقدمة','quality-management':'فحص الجودة والاستلام','engineering-toolbox':'الأدوات والمراجع الفنية','road-geometry':'محاور الطريق والمنحنيات','traffic-engineering':'المرور والسعة المرورية','geotechnical':'التربة والأعمال الترابية','maintenance-assets':'صيانة الطريق وأصوله','environment-materials':'مواد الطريق والبيئة','settings':'الإعدادات والنسخ الاحتياطي','intelligence-center':'مركز تشغيل بيانات المشروع','field-suite':'كل أدوات الموقع','engineering-inspector':'فحص الطريق وضبط الجودة','productivity':'حساب إنتاجية الموقع','commercial-pro':'العقود والمطالبات والاعتمادات','project-controls-pro':'المستندات والتقارير','hr':'دليل الشركات والتوظيف','azkar':'الأذكار'};
  buttons.forEach((b,id)=>{const span=$('span',b);if(span&&rename[id])span.textContent=rename[id]});
 }
 function addTechnicalGlossary(){
  const terms=[
   [/\bBOQ\b/i,'BOQ: جدول الكميات؛ البنود والكميات والأسعار المتفق عليها في المشروع.'],
   [/\bCBR\b/i,'CBR: اختبار نسبة تحمل التربة؛ مؤشر لمقاومة التربة للاختراق.'],
   [/\bNCR\b/i,'NCR: تقرير حالة عدم مطابقة؛ لتوثيق العمل أو المادة المخالفة للمواصفة.'],
   [/\bCAPA\b/i,'CAPA: إجراء تصحيحي ووقائي؛ لمعالجة سبب المشكلة ومنع تكرارها.'],
   [/\bMIR\b/i,'MIR: طلب فحص أو اعتماد مواد قبل استخدامها بالمشروع.'],
   [/\bWIR\b/i,'WIR: طلب فحص أعمال منفذة قبل الانتقال للمرحلة التالية.'],
   [/\bRFI\b/i,'RFI: طلب استفسار فني لتوضيح نقطة غير واضحة بالرسومات أو المواصفات.'],
   [/\bGIS\b/i,'GIS: نظم المعلومات الجغرافية؛ ربط بيانات الطريق بمواقعها على الخريطة.'],
   [/\bGPS\b/i,'GPS: نظام تحديد الموقع؛ يعطي إحداثيات تقريبية أو دقيقة حسب الجهاز والظروف.'],
   [/\bJMF\b/i,'JMF: الصيغة المعتمدة للخلطة الأسفلتية؛ توضح نسب ومواصفات مكونات الخلطة.'],
   [/\bESAL\b/i,'ESAL: عدد الأحمال المحورية المكافئة المستخدمة في تحليل المرور التصميمي.'],
   [/\bPCI\b/i,'PCI: مؤشر حالة الرصف؛ طريقة معيارية لتقييم حالة سطح الطريق وفق إجراء محدد.'],
   [/\bSN\b/i,'SN: الرقم الإنشائي للرصف؛ مؤشر لتجميع مساهمة طبقات الرصف في المقاومة الإنشائية.'],
   [/Crossfall/i,'Crossfall: الميل العرضي للطريق لتوجيه مياه الأمطار نحو المصارف.'],
   [/Proctor/i,'Proctor: اختبار يحدد علاقة الرطوبة بالكثافة الجافة لتقييم الدمك.'],
   [/Marshall/i,'Marshall: طريقة معملية لتقييم خواص تصميم الخلطة الأسفلتية وفق الإجراء المعتمد.'],
   [/\bITP\b/i,'ITP: خطة الفحص والاختبار؛ تحدد نقاط الفحص وتكرار الاختبارات ومسؤوليات الاعتماد.']
  ];
  $$('h1,h2,h3,.module-card p').forEach(node=>{
   if(node.dataset.glossaryDone==='1')return;
   const text=node.textContent||'';const found=terms.find(([re])=>re.test(text));if(!found)return;
   const note=document.createElement('small');note.className='ar-term-help';note.textContent=found[1];node.insertAdjacentElement('afterend',note);node.dataset.glossaryDone='1';
  });
 }
 function addPageGuides(){
  $$('.page').forEach(page=>{
   if(page.id==='home'||page.querySelector('.page-quick-guide'))return;
   const head=$('.page-head',page); if(!head)return;
   const p=$('p',head); if(!p)return;
   const box=document.createElement('aside');box.className='page-quick-guide';
   box.innerHTML='<b>ببساطة: </b><span></span><small>قبل اعتماد أي نتيجة: راجع الوحدة، ورسومات المشروع، والمواصفة المعتمدة.</small>';
   $('.page-quick-guide span',box).textContent=p.textContent.trim();
   head.insertAdjacentElement('afterend',box);
  });
 }
 function run(){orderNavigation();addPageGuides();addTechnicalGlossary();addFieldGuides();}
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',run,{once:true});else run();
 // Re-run only for dynamically created form fields, without duplicating existing help.
 let guideTimer=0;
 const observer=new MutationObserver(records=>{
  const added=[];
  for(const record of records) for(const node of record.addedNodes) if(node.nodeType===1) added.push(node);
  if(!added.length)return;
  clearTimeout(guideTimer);
  guideTimer=setTimeout(()=>added.forEach(node=>addFieldGuides(node)),120);
 });
 observer.observe(document.documentElement,{childList:true,subtree:true});
})();

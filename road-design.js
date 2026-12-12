/* ROAD CALCULATOR PRO – road geometry, traffic and drainage tools */
(()=>{
 'use strict';
 const $=id=>document.getElementById(id);
 const num=id=>{const el=$(id);return el&&el.value.trim()!==''?Number(el.value):NaN};
 const fmt=n=>new Intl.NumberFormat('ar-EG',{maximumFractionDigits:3}).format(n);
 const show=(id,msg)=>{const el=$(id);if(el)el.textContent=msg};
 const valid=(values,checks)=>values.every(Number.isFinite)&&checks();
 const bind=(button,fn)=>$(button)?.addEventListener('click',fn);
 bind('rdCurveCalc',()=>{
  const R=num('rdRadius'),d=num('rdDelta');
  if(!valid([R,d],()=>R>0&&d>0&&d<180)){show('rdCurveResult','تحقق من إدخال R أكبر من صفر وزاوية Δ بين 0 و180 درجة.');return;}
  const a=d*Math.PI/360,T=R*Math.tan(a),L=Math.PI*R*d/180,LC=2*R*Math.sin(a),E=R*(1/Math.cos(a)-1),M=R*(1-Math.cos(a));
  show('rdCurveResult',`طول المماس T = ${fmt(T)} م\nطول القوس L = ${fmt(L)} م\nطول الوتر الطويل LC = ${fmt(LC)} م\nالإزاحة الخارجية E = ${fmt(E)} م\nالسهم الأوسط M = ${fmt(M)} م`);
 });
 bind('rdSuperCalc',()=>{
  const V=num('rdSpeed'),R=num('rdSupR'),f=num('rdFriction'),max=num('rdMaxE');
  if(!valid([V,R,f,max],()=>V>0&&R>0&&f>=0&&f<=1&&max>0)){show('rdSuperResult','تحقق من السرعة ونصف القطر والاحتكاك وحد التعلية.');return;}
  const e=V*V/(127*R)-f,ep=e*100;
  let note=e<0?'القيمة المحسوبة سالبة؛ الاحتكاك المفترض وحده يتجاوز متطلب الاتزان في هذه المعادلة.':ep>max?`القيمة تتجاوز الحد المدخل (${fmt(max)}%). يلزم مراجعة السرعة ونصف القطر ومعايير التصميم.`:'القيمة ضمن الحد الأقصى الذي أدخلته، مع ضرورة مراجعة الكود المعتمد.';
  show('rdSuperResult',`التعلية المحسوبة e = ${fmt(ep)} %\n${note}\nالمعادلة المستخدمة: e = V²/(127R) − f.`);
 });
 bind('rdSsdCalc',()=>{
  const V=num('rdSsdV'),t=num('rdSsdT'),f=num('rdSsdF'),g=num('rdSsdG')/100,den=254*(f+g);
  if(!valid([V,t,f,g],()=>V>0&&t>0&&f>0&&den>0)){show('rdSsdResult','المدخلات غير صالحة؛ تأكد أن f + G أكبر من صفر. الميل الموجب صعود والسالب هبوط.');return;}
  const reaction=.278*V*t,braking=V*V/den,total=reaction+braking;
  show('rdSsdResult',`مسافة رد الفعل = ${fmt(reaction)} م\nمسافة الفرملة = ${fmt(braking)} م\nمسافة التوقف SSD = ${fmt(total)} م\nتم اعتبار الميل الموجب صعوداً والسالب هبوطاً.`);
 });
 bind('rdEsalCalc',()=>{
  const A=num('rdAadt'),truck=num('rdTruck')/100,D=num('rdDir'),L=num('rdLane'),E=num('rdEsalTruck'),g=num('rdGrowth')/100,n=num('rdYears');
  if(!valid([A,truck,D,L,E,g,n],()=>A>=0&&truck>=0&&truck<=1&&D>=0&&D<=1&&L>=0&&L<=1&&E>=0&&g>-.99&&n>0)){show('rdEsalResult','تحقق من النسب والمعاملات وفترة التصميم. معاملات الاتجاه والحارة ونسبة الشاحنات يجب أن تكون بين 0 و1 بعد تحويل النسب.');return;}
  const growthFactor=Math.abs(g)<1e-12?n:(Math.pow(1+g,n)-1)/g;
  const total=A*truck*D*L*E*365*growthFactor;
  show('rdEsalResult',`معامل النمو التراكمي = ${fmt(growthFactor)}\nالأحمال المرورية التراكمية = ${fmt(total)} ESAL\nافتراض: AADT ثابت كنقطة بداية، والنمو سنوي مركب، ومعامل ESAL المدخل متوسط لكل شاحنة.`);
 });
 bind('rdRunoffCalc',()=>{
  const C=num('rdRunoffC'),i=num('rdRainI'),A=num('rdAreaHa');
  if(!valid([C,i,A],()=>C>=0&&C<=1&&i>=0&&A>=0)){show('rdRunoffResult','معامل الجريان يجب أن يكون من 0 إلى 1، وشدة المطر والمساحة لا تقلان عن صفر.');return;}
  const q=.00278*C*i*A;
  show('rdRunoffResult',`التصرف التصميمي التقديري Q = ${fmt(q)} م³/ث\nالمعادلة: 0.00278 × ${fmt(C)} × ${fmt(i)} × ${fmt(A)}.`);
 });
 bind('rdManningCalc',()=>{
  const b=num('rdChanB'),y=num('rdChanY'),n=num('rdManningN'),S=num('rdSlope');
  if(!valid([b,y,n,S],()=>b>0&&y>0&&n>0&&S>0)){show('rdManningResult','يجب أن تكون الأبعاد ومعامل ماننج وميل القاع أكبر من صفر.');return;}
  const area=b*y,perimeter=b+2*y,rh=area/perimeter,v=(1/n)*Math.pow(rh,2/3)*Math.sqrt(S),q=v*area;
  show('rdManningResult',`المساحة المبتلة A = ${fmt(area)} م²\nالمحيط المبتل P = ${fmt(perimeter)} م\nنصف القطر الهيدروليكي Rh = ${fmt(rh)} م\nالسرعة V = ${fmt(v)} م/ث\nالتصرف Q = ${fmt(q)} م³/ث`);
 });
})();

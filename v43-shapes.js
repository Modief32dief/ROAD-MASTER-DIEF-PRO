/* ROAD CALCULATOR PRO V43 — geometry and quantity tools */
(() => {
'use strict';
const $ = (s, r=document) => r.querySelector(s);
const shape = $('#rp43Shape'), inputs = $('#rp43Inputs'), results = $('#rp43Results');
if (!shape || !inputs || !results) return;
const definitions = {
 rectangle:[['length','الطول','100'],['width','العرض','7.5']],
 square:[['side','طول الضلع','10']],
 circle:[['radius','نصف القطر','5']],
 triangle:[['base','القاعدة','10'],['height','الارتفاع','6']],
 heron:[['a','الضلع الأول','5'],['b','الضلع الثاني','6'],['c','الضلع الثالث','7']],
 trapezoid:[['top','القاعدة الصغرى','5'],['bottom','القاعدة الكبرى','9'],['height','الارتفاع','4']],
 parallelogram:[['base','القاعدة','8'],['height','الارتفاع العمودي','5'],['side','الضلع الجانبي','6']],
 ellipse:[['a','نصف المحور الأكبر','6'],['b','نصف المحور الأصغر','4']],
 annulus:[['R','نصف القطر الخارجي','5'],['r','نصف القطر الداخلي','3']],
 sector:[['radius','نصف القطر','5'],['angle','الزاوية المركزية بالدرجات','90']],
 segment:[['radius','نصف القطر','5'],['angle','الزاوية المركزية بالدرجات (أقل من 180)','90']],
 rhombus:[['d1','القطر الأول','8'],['d2','القطر الثاني','6'],['side','طول الضلع لحساب المحيط','5']],
 kite:[['d1','القطر الأول','8'],['d2','القطر الثاني','6']],
 'regular-polygon':[['sides','عدد الأضلاع (3 إلى 20)','6'],['side','طول الضلع','4']],
 polygon:[['points','الإحداثيات (سطر لكل نقطة: X,Y)','0,0\n10,0\n8,5\n2,5','textarea']],
 'road-section':[['top','العرض العلوي','12'],['bottom','العرض السفلي','8'],['height','العمق / الارتفاع','1.5'],['length','طول القطاع على الطريق','100']],
 box:[['length','الطول','10'],['width','العرض','5'],['height','الارتفاع','3']],
 cube:[['side','طول حرف المكعب','4']],
 cylinder:[['radius','نصف القطر','2'],['height','الارتفاع','5']],
 sphere:[['radius','نصف القطر','3']],
 hemisphere:[['radius','نصف القطر','3']],
 cone:[['radius','نصف القطر','2'],['height','الارتفاع','5']],
 frustum:[['R','نصف قطر القاعدة الكبرى','3'],['r','نصف قطر القاعدة الصغرى','1.5'],['height','الارتفاع','4']],
 prism:[['base','قاعدة المثلث','6'],['triangleHeight','ارتفاع المثلث','4'],['length','طول المنشور','10']],
 'square-pyramid':[['side','طول ضلع القاعدة','4'],['height','الارتفاع العمودي','6']]
};
function renderInputs(){
 const fields=definitions[shape.value]||[];
 inputs.innerHTML=fields.map(([id,label,value,type])=> type==='textarea'
 ? `<label class="wide">${label}<textarea id="rp43-${id}" rows="4" spellcheck="false">${value.replaceAll('&','&amp;').replaceAll('<','&lt;')}</textarea></label>`
 : `<label>${label} (${$('#rp43Unit').value})<input id="rp43-${id}" type="number" min="0" step="any" value="${value}"></label>`).join('');
 results.innerHTML='<p class="muted">أدخل الأبعاد ثم اضغط احسب النتائج.</p>';
}
function num(id){const el=$(`#rp43-${id}`);const n=Number(el?.value);if(!el || !Number.isFinite(n) || n<=0)throw new Error(`أدخل قيمة موجبة وصحيحة للحقل: ${el?.previousElementSibling?.textContent||id}`);return n;}
function fmt(n){return Number(n).toLocaleString('ar-EG',{maximumFractionDigits:4});}
function card(label,value,unit){return `<div class="rp43-result"><small>${label}</small><b>${fmt(value)} ${unit}</b></div>`;}
function calculate(){
 const factor={m:1,cm:.01,mm:.001}[$('#rp43Unit').value]||1;
 const L=id=>num(id)*factor;
 let area=null,perimeter=null,volume=null,surface=null,details='';
 switch(shape.value){
 case 'rectangle':{const a=L('length'),b=L('width');area=a*b;perimeter=2*(a+b);details='المساحة = الطول × العرض';break}
 case 'square':{const a=L('side');area=a*a;perimeter=4*a;details='المساحة = الضلع²';break}
 case 'circle':{const r=L('radius');area=Math.PI*r*r;perimeter=2*Math.PI*r;details='المساحة = π × نق²';break}
 case 'triangle':{const b=L('base'),h=L('height');area=b*h/2;details='المساحة = القاعدة × الارتفاع ÷ 2؛ المحيط غير محسوب لأن الضلعين الجانبيين غير مدخلين.';break}
 case 'heron':{const a=L('a'),b=L('b'),c=L('c');if(a+b<=c||a+c<=b||b+c<=a)throw new Error('الأضلاع لا تكوّن مثلثاً صحيحاً.');const p=(a+b+c)/2;area=Math.sqrt(p*(p-a)*(p-b)*(p-c));perimeter=a+b+c;details='قانون هيرون: √[نق × (نق−أ) × (نق−ب) × (نق−ج)]';break}
 case 'trapezoid':{const a=L('top'),b=L('bottom'),h=L('height');area=(a+b)*h/2;details='المساحة = (مجموع القاعدتين × الارتفاع) ÷ 2؛ المحيط غير محسوب لأن الضلعين الجانبيين غير مدخلين.';break}
 case 'parallelogram':{const b=L('base'),h=L('height'),s=L('side');area=b*h;perimeter=2*(b+s);details='المساحة = القاعدة × الارتفاع العمودي';break}
 case 'ellipse':{const a=L('a'),b=L('b');area=Math.PI*a*b;perimeter=Math.PI*(3*(a+b)-Math.sqrt((3*a+b)*(a+3*b)));details='المحيط باستخدام تقريب رامانوجان';break}
 case 'annulus':{const R=L('R'),r=L('r');if(R<=r)throw new Error('نصف القطر الخارجي يجب أن يكون أكبر من الداخلي.');area=Math.PI*(R*R-r*r);perimeter=2*Math.PI*(R+r);details='مساحة الحلقة = π × (R² − r²)، والمحيط مجموع محيطي الدائرتين.';break}
 case 'sector':{const r=L('radius'),a=num('angle');if(a>360)throw new Error('الزاوية يجب ألا تتجاوز 360 درجة.');area=Math.PI*r*r*a/360;perimeter=2*r+2*Math.PI*r*a/360;details='مساحة القطاع = πr² × الزاوية ÷ 360.';break}
 case 'segment':{const r=L('radius'),a=num('angle');if(a>=180)throw new Error('هذه الحاسبة للقطعة الدائرية الصغرى؛ أدخل زاوية أقل من 180 درجة.');const rad=a*Math.PI/180;area=(r*r/2)*(rad-Math.sin(rad));perimeter=2*r*Math.sin(rad/2)+r*rad;details='مساحة القطعة = (r² ÷ 2) × (θ − sin θ)، حيث θ بالراديان.';break}
 case 'rhombus':{const d1=L('d1'),d2=L('d2'),side=L('side');area=d1*d2/2;perimeter=4*side;details='مساحة المعين = حاصل ضرب القطرين ÷ 2؛ تأكد من توافق الضلع مع القطرين.';break}
 case 'kite':{const d1=L('d1'),d2=L('d2');area=d1*d2/2;details='مساحة الطائرة الورقية = حاصل ضرب القطرين المتعامدين ÷ 2.';break}
 case 'regular-polygon':{const n=num('sides'),a=L('side');if(!Number.isInteger(n)||n<3||n>20)throw new Error('عدد الأضلاع يجب أن يكون عدداً صحيحاً من 3 إلى 20.');perimeter=n*a;area=n*a*a/(4*Math.tan(Math.PI/n));details='مساحة المضلع المنتظم = n × الضلع² ÷ [4 × tan(π ÷ n)].';break}
 case 'polygon':{const pts=$('#rp43-points').value.trim().split(/\n+/).map(line=>line.split(',').map(Number));if(pts.length<3||pts.some(p=>p.length!==2||p.some(v=>!Number.isFinite(v))))throw new Error('أدخل 3 نقاط على الأقل بصيغة X,Y كل نقطة في سطر.');const xy=pts.map(([x,y])=>[x*factor,y*factor]);let sum=0,per=0;for(let i=0;i<xy.length;i++){const p=xy[i],q=xy[(i+1)%xy.length];sum+=p[0]*q[1]-q[0]*p[1];per+=Math.hypot(q[0]-p[0],q[1]-p[1]);}area=Math.abs(sum)/2;perimeter=per;details='المساحة بطريقة الحذاء (Shoelace) من الإحداثيات المدخلة';break}
 case 'road-section':{const top=L('top'),bottom=L('bottom'),h=L('height'),len=L('length');area=(top+bottom)*h/2;perimeter=top+bottom+2*Math.hypot(h,(top-bottom)/2);volume=area*len;details='قطاع شبه منحرف؛ الحجم = مساحة القطاع × طول الطريق';break}
 case 'box':{const a=L('length'),b=L('width'),h=L('height');volume=a*b*h;surface=2*(a*b+a*h+b*h);area=a*b;details='الحجم = الطول × العرض × الارتفاع';break}
 case 'cube':{const a=L('side');volume=a**3;surface=6*a*a;area=a*a;perimeter=12*a;details='حجم المكعب = الضلع³؛ المساحة السطحية = 6 × الضلع².';break}
 case 'cylinder':{const r=L('radius'),h=L('height');volume=Math.PI*r*r*h;surface=2*Math.PI*r*(r+h);area=Math.PI*r*r;perimeter=2*Math.PI*r;details='الحجم = π × نق² × الارتفاع';break}
 case 'sphere':{const r=L('radius');volume=4*Math.PI*r**3/3;surface=4*Math.PI*r*r;details='حجم الكرة = 4πr³ ÷ 3؛ المساحة السطحية = 4πr².';break}
 case 'hemisphere':{const r=L('radius');volume=2*Math.PI*r**3/3;surface=3*Math.PI*r*r;area=Math.PI*r*r;details='حجم نصف الكرة = 2πr³ ÷ 3؛ المساحة السطحية الكلية تشمل القاعدة الدائرية = 3πr².';break}
 case 'cone':{const r=L('radius'),h=L('height'),slant=Math.hypot(r,h);volume=Math.PI*r*r*h/3;surface=Math.PI*r*(r+slant);area=Math.PI*r*r;perimeter=2*Math.PI*r;details='الحجم = π × نق² × الارتفاع ÷ 3';break}
 case 'frustum':{const R=L('R'),r=L('r'),h=L('height');if(R<=r)throw new Error('نصف قطر القاعدة الكبرى يجب أن يكون أكبر من الصغرى.');const slant=Math.hypot(h,R-r);volume=Math.PI*h*(R*R+R*r+r*r)/3;surface=Math.PI*(R+r)*slant+Math.PI*(R*R+r*r);area=Math.PI*R*R;details='الحجم = πh × (R² + Rr + r²) ÷ 3';break}
 case 'prism':{const b=L('base'),h=L('triangleHeight'),len=L('length'),hyp=Math.hypot(b,h);area=b*h/2;volume=area*len;perimeter=b+h+hyp;surface=perimeter*len+2*area;details='حجم المنشور = مساحة المثلث × طول المنشور (مثلث قائم)';break}
 case 'square-pyramid':{const a=L('side'),h=L('height'),slant=Math.hypot(h,a/2);area=a*a;volume=a*a*h/3;surface=a*a+2*a*slant;details='حجم الهرم الرباعي = مساحة القاعدة × الارتفاع ÷ 3؛ المساحة الكلية تشمل الأوجه الأربعة.';break}
 }
 const out=[];if(area!==null)out.push(card('المساحة / مساحة القاعدة',area,'م²'));if(perimeter!==null)out.push(card('المحيط',perimeter,'م'));if(volume!==null)out.push(card('الحجم',volume,'م³'));if(surface!==null)out.push(card('المساحة السطحية الكلية',surface,'م²'));
 results.innerHTML=`<div class="rp43-results-grid">${out.join('')}</div><p class="rp43-formula">${details}</p>`;
}
shape.addEventListener('change',renderInputs);
$('#rp43Unit').addEventListener('change',renderInputs);
$('#rp43Calculate').addEventListener('click',()=>{try{calculate()}catch(e){results.innerHTML=`<p class="rp43-error">${String(e.message||e).replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]))}</p>`}});
$('#rp43Reset').addEventListener('click',renderInputs);
renderInputs();
})();

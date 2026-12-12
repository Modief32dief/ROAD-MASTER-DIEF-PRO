import { readFile } from 'node:fs/promises';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const source=await readFile(new URL('../engineering-inspector.js',import.meta.url),'utf8');
const store=new Map(), elements=new Map();
function el(id){if(!elements.has(id))elements.set(id,{id,textContent:'',innerHTML:'',value:'',handlers:{},addEventListener(type,fn){this.handlers[type]=fn},reset(){this.wasReset=true}});return elements.get(id)}
const document={getElementById:el,addEventListener(type,fn){this.handlers??={};this.handlers[type]=fn}};
const localStorage={getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,String(v))};
class FD{constructor(form){this.form=form}entries(){return Object.entries(this.form.values||{})}[Symbol.iterator](){return this.entries()[Symbol.iterator]()}}
const window={REP_QUEUE_CLOUD_SYNC(){},addEventListener(){}};
const context={document,localStorage,window,navigator:{onLine:false},FormData:FD,Date,Math,JSON,URL:{createObjectURL:()=>'',revokeObjectURL(){}},Blob,alert:()=>{},confirm:()=>true,globalThis:{crypto:{randomUUID:()=>`rei-${Math.random()}`}}};
vm.runInNewContext(source,context);
const defect=el('reiDefectForm');defect.values={project:'طريق تجريبي',start:'1+000',end:'1+020',lane:'يمين',type:'تخدد',severity:'متوسطة',length:'20',width:'0.4',notes:''};defect.handlers.submit({preventDefault(){},currentTarget:defect});
let state=JSON.parse(store.get('roadProEngineeringV53'));assert.equal(state.defects.length,1);assert.equal(state.defects[0].area,8);assert.equal(el('reiDefectCount').textContent,1);
const test=el('reiTestForm');test.values={project:'طريق تجريبي',layer:'Base Course',testName:'نسبة الدمك',station:'1+000',value:'97',unit:'%',min:'95',max:'100',reference:'ITP-01'};test.handlers.submit({preventDefault(){},currentTarget:test});
state=JSON.parse(store.get('roadProEngineeringV53'));assert.equal(state.tests[0].assessment,'داخل الحدود المدخلة');assert.equal(el('reiFailCount').textContent,0);
test.values={...test.values,value:'90'};test.handlers.submit({preventDefault(){},currentTarget:test});state=JSON.parse(store.get('roadProEngineeringV53'));assert.equal(state.tests[1].assessment,'خارج الحدود المدخلة');assert.equal(el('reiFailCount').textContent,1);
const layer=el('reiLayerForm');layer.values={project:'طريق تجريبي',layer:'Subbase',station:'1+000-1+100',surface:'مطابق',geometry:'مطابق',thickness:'مطابق',tests:'مطابق',status:'جاهز لطلب الفحص',notes:''};layer.handlers.submit({preventDefault(){},currentTarget:layer});state=JSON.parse(store.get('roadProEngineeringV53'));assert.equal(state.layers.length,1);assert.equal(el('reiLayerCount').textContent,1);
console.log('V53 engineering inspector runtime tests passed: distress area, test limits/pass-fail, layer checklist, persistence and counters.');

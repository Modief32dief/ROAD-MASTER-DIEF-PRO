import { readFile } from 'node:fs/promises';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const source=await readFile(new URL('../governance-pro.js',import.meta.url),'utf8');
const store=new Map();const elements=new Map();
function el(id){if(!elements.has(id))elements.set(id,{id,textContent:'',innerHTML:'',value:'',handlers:{},addEventListener(type,fn){this.handlers[type]=fn},reset(){this.wasReset=true}});return elements.get(id)}
const document={getElementById:el,addEventListener(type,fn){this.handlers??={};this.handlers[type]=fn}};
const localStorage={getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,String(v))};
class FD{constructor(form){this.form=form}entries(){return Object.entries(this.form.values||{})}[Symbol.iterator](){return this.entries()[Symbol.iterator]()}}
const window={addEventListener(){},REP_QUEUE_CLOUD_SYNC(){}};
const context={document,localStorage,window,navigator:{onLine:false},FormData:FD,Date,Math,JSON,URL:{createObjectURL:()=>'',revokeObjectURL(){}},Blob,alert:()=>{},confirm:()=>true,globalThis:{crypto:{randomUUID:()=>`id-${Math.random()}`}}};
vm.runInNewContext(source,context);
const team=el('govTeamForm');team.values={name:'مهندس اختبار',role:'مهندس موقع',project:'طريق تجريبي',phone:'',status:'نشط',actor:'مشرف الاختبار'};team.handlers.submit({preventDefault(){},currentTarget:team});
let data=JSON.parse(store.get('roadProGovernanceV52'));assert.equal(data.team.length,1);assert.equal(data.audit.length,1);assert.equal(el('govTeamCount').textContent,'1');
const hand=el('govHandoverForm');hand.values={project:'طريق تجريبي',date:'2026-12-11',shift:'صباحية',from:'أحمد',to:'محمد',status:'أعمال جارية',work:'تنفيذ طبقة أساس',openItems:'اختبار دمك',notes:'متابعة الرش'};hand.handlers.submit({preventDefault(){},currentTarget:hand});
data=JSON.parse(store.get('roadProGovernanceV52'));assert.equal(data.handovers.length,1);assert.equal(data.audit.length,2);assert.equal(el('govHandoverCount').textContent,'1');
console.log('V52 governance runtime smoke test passed: team creation, shift handover, counters and audit events.');

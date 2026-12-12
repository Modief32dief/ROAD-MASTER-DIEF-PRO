import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import vm from 'node:vm';

const app=await readFile('app.js','utf8');
const html=await readFile('index.html','utf8');
const start=app.indexOf('function setCloudMessage');
const end=app.indexOf("$('cloudLogout').onclick",start);
assert.ok(start>=0&&end>start,'cloud auth handlers must be present');

const elements=new Map();
const requiredIds=['cloudLoginMode','cloudSignupMode','cloudSignupPasswordField','cloudSignupPassword','cloudSendOtp','cloudCreateAccount','cloudAuthModeOptions','cloudEmail','cloudOtpField','cloudOtp','cloudOtpHelp','cloudVerifyOtp','cloudResendOtp','cloudCancelOtp','cloudMessage','cloudStatus','saveCloudConfig','supabaseUrl','supabaseKey'];
for(const id of requiredIds) elements.set(id,{
  id,value:'',hidden:false,disabled:false,readOnly:false,className:'',textContent:'',attributes:{},
  classList:{toggle(){}},
  setAttribute(name,value){this.attributes[name]=value},
  focus(){this.focused=true}
});
const calls={signUp:[],signInWithOtp:[],verifyOtp:[],resend:[]};
const plain=value=>JSON.parse(JSON.stringify(value));
let signupWait=null,signupError=null,resendError=null;
const auth={
  async signUp(credentials){calls.signUp.push(credentials);if(signupWait)await signupWait;return {data:{user:{id:'new-user'},session:null},error:signupError}},
  async signInWithOtp(credentials){calls.signInWithOtp.push(credentials);return {data:{},error:null}},
  async verifyOtp(credentials){calls.verifyOtp.push(credentials);return {data:{user:{id:'verified-user'},session:{user:{id:'verified-user'}}},error:null}},
  async resend(credentials){calls.resend.push(credentials);return {data:{},error:resendError}}
};
const context={
  $(id){const element=elements.get(id);assert.ok(element,`unexpected element ${id}`);return element},
  cloudClient:{auth},
  cloudConfig(){return {builtin:false}},
  cloudOtpFlow:null,cloudOtpEmail:'',cloudAuthMode:'login',cloudUser:null,
  setCloudStatus(){},
  toast(){},
  window:{},
  localStorage:{setItem(){}}
};
vm.runInNewContext(app.slice(start,end),context,{timeout:1000});

elements.get('cloudSignupMode').onclick();
assert.equal(elements.get('cloudSignupPasswordField').hidden,false);
elements.get('cloudEmail').value='new@example.com';
await elements.get('cloudCreateAccount').onclick();
assert.equal(calls.signUp.length,0,'signup must reject a missing password');
assert.match(elements.get('cloudMessage').textContent,/كلمة مرور/);
elements.get('cloudSignupPassword').value='test-password';
let releaseSignup;
signupWait=new Promise(resolve=>{releaseSignup=resolve});
const signupRequest=elements.get('cloudCreateAccount').onclick();
assert.equal(elements.get('cloudCreateAccount').disabled,true,'signup button must show a loading state');
releaseSignup();
await signupRequest;
signupWait=null;
assert.deepEqual(plain(calls.signUp),[{email:'new@example.com',password:'test-password'}]);
assert.equal(context.cloudOtpFlow,'signup');
assert.equal(elements.get('cloudOtpField').hidden,false);
assert.match(elements.get('cloudMessage').textContent,/لا تحتاج إلى فتح رابط/);

await elements.get('cloudResendOtp').onclick();
assert.deepEqual(plain(calls.resend),[{type:'signup',email:'new@example.com'}]);
resendError={message:'rate limited'};
await elements.get('cloudResendOtp').onclick();
assert.match(elements.get('cloudMessage').textContent,/تعذرت إعادة إرسال الرمز: rate limited/);
resendError=null;

elements.get('cloudOtp').value='123';
await elements.get('cloudVerifyOtp').onclick();
assert.equal(calls.verifyOtp.length,0);
assert.match(elements.get('cloudMessage').textContent,/6 أرقام/);

elements.get('cloudOtp').value='123456';
await elements.get('cloudVerifyOtp').onclick();
assert.deepEqual(plain(calls.verifyOtp),[{email:'new@example.com',token:'123456',type:'signup'}]);
assert.equal(context.cloudOtpFlow,null);

elements.get('cloudLoginMode').onclick();
elements.get('cloudEmail').value='existing@example.com';
await elements.get('cloudSendOtp').onclick();
assert.deepEqual(plain(calls.signInWithOtp[0]),{email:'existing@example.com',options:{shouldCreateUser:false}});
await elements.get('cloudResendOtp').onclick();
assert.deepEqual(plain(calls.signInWithOtp[1]),{email:'existing@example.com',options:{shouldCreateUser:false}});
elements.get('cloudOtp').value='654321';
await elements.get('cloudVerifyOtp').onclick();
assert.deepEqual(plain(calls.verifyOtp[1]),{email:'existing@example.com',token:'654321',type:'email'});

for(const id of ['cloudLoginMode','cloudSignupMode','cloudSignupPassword','cloudOtp','cloudVerifyOtp','cloudResendOtp','cloudCancelOtp']) {
  assert.ok(html.includes(`id="${id}"`),`signup OTP UI missing ${id}`);
}
assert.match(html,/pattern="\[0-9\]\{6\}"/,'OTP input must constrain the code to six digits');
console.log('Signup OTP checks passed: signUp, signup verification/resend, six-digit validation and preserved login OTP.');

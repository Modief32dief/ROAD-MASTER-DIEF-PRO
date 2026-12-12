/* ROAD CALCULATOR PRO v63 — local notification campaign drafts. No remote delivery is implied. */
(()=>{'use strict';
 const KEY='roadProCampaignDraftsV63', $=id=>document.getElementById(id);
 const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const read=()=>{try{const x=JSON.parse(localStorage.getItem(KEY)||'[]');return Array.isArray(x)?x:[]}catch{return[]}};
 let drafts=read();
 function toast(s){if(typeof window.toast==='function')window.toast(s);else if($('toast')){$('toast').textContent=s;$('toast').classList.add('show');setTimeout(()=>$('toast').classList.remove('show'),2600)}}
 function render(){const host=$('campaignRows');if(!host)return;host.innerHTML=drafts.length?drafts.slice().reverse().map(d=>`<div class="notify-row"><div><b>${esc(d.title)}</b><small>${esc(d.audienceLabel)} · ${esc(d.priorityLabel)} · ${esc(new Date(d.createdAt).toLocaleString('ar-EG'))}</small><small>${esc(d.body)}</small><small>${d.serverStatus==='queued'?'موجودة في قائمة الخادم — لم يتم الإرسال':'مسودة محلية — لم يتم الإرسال'}</small></div><div class="notify-actions">${d.serverStatus==='queued'?'':`<button type="button" data-queue-campaign="${esc(d.id)}">إضافة لقائمة الإرسال</button>`}<button type="button" data-export-campaign="${esc(d.id)}">تصدير</button><button type="button" class="danger" data-delete-campaign="${esc(d.id)}">حذف</button></div></div>`).join(''):'<p class="muted">لا توجد حملات محفوظة.</p>';
 host.querySelectorAll('[data-delete-campaign]').forEach(b=>b.onclick=()=>{drafts=drafts.filter(x=>x.id!==b.dataset.deleteCampaign);save()});host.querySelectorAll('[data-queue-campaign]').forEach(b=>b.onclick=()=>queueDraft(drafts.find(x=>x.id===b.dataset.queueCampaign)));host.querySelectorAll('[data-export-campaign]').forEach(b=>b.onclick=()=>exportOne(drafts.find(x=>x.id===b.dataset.exportCampaign)));}
 async function refreshServerCampaigns(){
  const host=$('serverCampaignRows');if(!host)return;
  const client=window.ROAD_CLOUD_CLIENT;
  if(!client){host.innerHTML='<p class="muted">اتصال Supabase غير مفعّل؛ لا يمكن قراءة الحملات المركزية.</p>';return}
  host.innerHTML='<p class="muted">جارٍ تحميل سجل الخادم...</p>';
  try{
   const {data,error}=await client.from('notification_campaigns').select('id,title,body,audience,priority,status,created_at,updated_at').order('created_at',{ascending:false}).limit(100);
   if(error)throw error;
   const rows=Array.isArray(data)?data:[];
   host.innerHTML=rows.length?rows.map(c=>`<div class="notify-row"><div><b>${esc(c.title)}</b><small>${esc(c.audience)} · ${esc(c.priority)} · ${esc(new Date(c.created_at).toLocaleString('ar-EG'))}</small><small>${esc(c.body)}</small><small>حالة الخادم: <strong>${esc(c.status)}</strong></small><div class="campaign-audit" id="campaign-audit-${esc(c.id)}" hidden></div></div><div class="notify-actions"><button type="button" data-campaign-audit="${esc(c.id)}">سجل الأحداث</button>${c.status==='queued'?`<button type="button" class="danger" data-cancel-server-campaign="${esc(c.id)}">إلغاء الحملة</button>`:''}</div></div>`).join(''):'<p class="muted">لا توجد حملات مركزية حتى الآن.</p>';
   host.querySelectorAll('[data-cancel-server-campaign]').forEach(b=>b.onclick=()=>cancelServerCampaign(b.dataset.cancelServerCampaign,b));
   host.querySelectorAll('[data-campaign-audit]').forEach(b=>b.onclick=()=>loadCampaignAudit(b.dataset.campaignAudit,b));
  }catch(e){host.innerHTML=`<p class="muted">تعذر تحميل الحملات المركزية: ${esc(e.message||'خطأ غير معروف')}</p>`}
 }

 async function loadCampaignAudit(id,button){
  const client=window.ROAD_CLOUD_CLIENT;if(!client||!id)return;
  const box=$(`campaign-audit-${id}`);if(!box)return;
  if(!box.hidden){box.hidden=true;return}
  box.hidden=false;box.innerHTML='<small>جارٍ تحميل سجل الأحداث...</small>';button.disabled=true;
  try{
   const {data,error}=await client.from('notification_campaign_events').select('event_type,old_status,new_status,occurred_at').eq('campaign_id',id).order('occurred_at',{ascending:false}).limit(50);
   if(error)throw error;
   const rows=Array.isArray(data)?data:[];
   const label=s=>({queued:'قيد الانتظار',processing:'قيد المعالجة',sent:'تم الإرسال',failed:'فشل',cancelled:'ملغاة'}[s]||s||'—');
   box.innerHTML=rows.length?`<div class="campaign-audit-list">${rows.map(ev=>`<small>• ${ev.event_type==='created'?'إنشاء الحملة':`تغيير الحالة: ${esc(label(ev.old_status))} ← ${esc(label(ev.new_status))}`} · ${esc(new Date(ev.occurred_at).toLocaleString('ar-EG'))}</small>`).join('')}</div>`:'<small>لا توجد أحداث مسجلة. تأكد من تطبيق ترحيل V68.</small>';
  }catch(e){box.innerHTML=`<small>تعذر تحميل السجل: ${esc(e.message||'خطأ غير معروف')} — تحقق من تطبيق V68.</small>`}
  finally{button.disabled=false}
 }
 async function cancelServerCampaign(id,button){
  const client=window.ROAD_CLOUD_CLIENT;if(!client||!id)return;
  if(!window.confirm('هل تريد إلغاء هذه الحملة؟ لا يمكن إلغاء حملة بدأ إرسالها.'))return;
  button.disabled=true;
  try{const {data,error}=await client.rpc('cancel_notification_campaign',{p_campaign_id:id});if(error)throw error;if(data!==true)throw new Error('الحملة لم تعد في حالة تسمح بالإلغاء');toast('تم إلغاء الحملة الموجودة في قائمة الانتظار');await refreshServerCampaigns()}
  catch(e){button.disabled=false;toast(`تعذر إلغاء الحملة: ${e.message||'خطأ غير معروف'}`)}
 }
 function save(){localStorage.setItem(KEY,JSON.stringify(drafts));render()}
 async function queueDraft(d){if(!d)return;const client=window.ROAD_CLOUD_CLIENT;if(!client){toast('اتصال Supabase غير مفعّل');return}const b=document.querySelector(`[data-queue-campaign="${CSS.escape(d.id)}"]`);if(b)b.disabled=true;try{const {data,error}=await client.functions.invoke('queue-notification-campaign',{body:{title:d.title,body:d.body,audience:d.audience,priority:d.priority}});if(error)throw error;if(!data?.success)throw new Error(data?.error||'تعذر إضافة الحملة');d.serverStatus='queued';d.serverCampaignId=data.campaign?.id||null;d.queuedAt=new Date().toISOString();save();toast('تمت إضافة الحملة إلى قائمة الخادم — لم يتم إرسال إشعار بعد')}catch(e){if(b)b.disabled=false;toast(`تعذر رفع الحملة: ${e.message||'خطأ غير معروف'}`)}}
 function download(data,name){const blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}
 function exportOne(d){if(d)download({schema:'road-pro-notification-campaign/v1',delivery:'not-sent',campaign:d},`road-pro-campaign-${d.id}.json`)}
 async function authorize(){const panel=$('campaignPanel');if(!panel)return;const client=window.ROAD_CLOUD_CLIENT;if(!client){panel.hidden=true;return}try{const {data:{session}}=await client.auth.getSession();if(!session?.user){panel.hidden=true;return}const {data,error}=await client.from('profiles').select('role,full_name').eq('user_id',session.user.id).maybeSingle();if(error)throw error;const allowed=data?.role==='admin';panel.hidden=!allowed;const status=$('campaignAccessStatus');if(status)status.textContent=allowed?`مدير معتمد: ${data.full_name||session.user.email}`:'لا توجد صلاحية مدير لهذا الحساب';}catch(e){panel.hidden=true;console.warn('Admin role verification unavailable:',e.message)}}
 function init(){const settings=$('settings');if(!settings||$('campaignPanel'))return;const panel=document.createElement('article');panel.className='panel';panel.id='campaignPanel';panel.hidden=true;panel.innerHTML=`<div class="row between"><div><span class="eyebrow">ADMIN WORKFLOW · V68</span><h3>مركز إعداد الحملات والتنبيهات</h3></div><span class="cloud-status" id="campaignAccessStatus">جارٍ التحقق من صلاحية المدير...</span></div><p>أنشئ حملات واحفظها محلياً، ثم ارفعها إلى قائمة مركزية آمنة بعد التحقق من صلاحية المدير على الخادم. الإضافة إلى القائمة لا تعني إرسال Push أو وصوله. يتضمن هذا الإصدار سجل أحداث لتوثيق الإنشاء وتغييرات الحالة.</p><form id="campaignForm" class="fields"><label>عنوان الحملة<input id="campaignTitle" maxlength="100" required placeholder="مثال: تحديث موعد تسليم المشروع"></label><label>الفئة المستهدفة<select id="campaignAudience"><option value="all">كل المستخدمين</option><option value="engineers">المهندسون</option><option value="site">فريق الموقع</option><option value="lab">فريق المعمل</option></select></label><label>الأولوية<select id="campaignPriority"><option value="normal">عادية</option><option value="high">عاجلة</option><option value="low">منخفضة</option></select></label><label class="wide">نص الرسالة<textarea id="campaignBody" rows="3" maxlength="500" required placeholder="اكتب محتوى التنبيه..."></textarea></label><div class="actions wide"><button class="primary" type="submit">حفظ مسودة الحملة</button><button type="button" id="exportCampaigns">تصدير كل المسودات JSON</button></div></form><div class="row between"><h4>المسودات المحلية</h4><span class="muted">لم يتم إرسالها</span></div><div id="campaignRows" class="notify-list"></div><div class="row between"><h4>سجل الحملات على الخادم</h4><button type="button" id="refreshServerCampaigns">تحديث السجل</button></div><div id="serverCampaignRows" class="notify-list"></div><small class="muted">لا تضع بيانات سرية أو مفاتيح API في الرسائل. سجل الأحداث يوثق الإنشاء وتغييرات الحالة فقط، ولا يمثل تأكيد تسليم للهاتف. يلزم تطبيق ترحيل SUPABASE_V68_CAMPAIGN_AUDIT.sql.</small>`;
 const notify=$('notifyPanel');if(notify)notify.insertAdjacentElement('afterend',panel);else settings.append(panel);
 $('campaignForm').addEventListener('submit',e=>{e.preventDefault();const title=$('campaignTitle').value.trim(),body=$('campaignBody').value.trim();if(!title||!body)return;const audience=$('campaignAudience').value,priority=$('campaignPriority').value;drafts.push({id:crypto.randomUUID?.()||String(Date.now()),title,body,audience,audienceLabel:$('campaignAudience').selectedOptions[0].textContent,priority,priorityLabel:$('campaignPriority').selectedOptions[0].textContent,createdAt:new Date().toISOString(),status:'draft'});save();e.target.reset();toast('تم حفظ مسودة الحملة محلياً — لم يتم الإرسال')});
 $('exportCampaigns').onclick=()=>download({schema:'road-pro-notification-campaigns/v1',delivery:'not-sent',exportedAt:new Date().toISOString(),campaigns:drafts},'road-pro-notification-campaigns-v63.json');render();authorize();$('refreshServerCampaigns').onclick=refreshServerCampaigns;refreshServerCampaigns();window.addEventListener('roadpro-auth-changed',()=>{authorize();refreshServerCampaigns()});
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();

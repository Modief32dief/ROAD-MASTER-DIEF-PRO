# تفعيل تسجيل الدخول برمز بريد من 6 أرقام

1. افتح مشروع Supabase المرتبط بالتطبيق.
2. من Authentication > Providers > Email تأكد من تفعيل Email وConfirm email، واضبط OTP Length على `6`.
3. قالب **Confirm signup** هو القالب المستخدم للحساب الجديد أو البريد غير المؤكد. التسجيل في التطبيق يستخدم كلمة مرور مع `auth.signUp` ثم تأكيد الرمز بـ `verifyOtp` من النوع `signup`. اترك قالب **Magic link or OTP** دون تغيير للحفاظ على طريقة دخول الحسابات الموجودة.
4. إذا كان محرر القالب للقراءة فقط، حدّثه عبر Management API المدعوم. استخدم Project Ref ورمز وصول شخصي لـ Supabase Management API في بيئتك المحلية فقط؛ لا ترسل الرمز أو تضعه في ملفات التطبيق أو المستودع. الطلب التالي يعدّل طول OTP ومحتوى قالب التسجيل فقط:

   ```sh
   curl --fail-with-body --request PATCH \
     "https://api.supabase.com/v1/projects/${PROJECT_REF}/config/auth" \
     --header "Authorization: Bearer ${SUPABASE_ACCESS_TOKEN}" \
     --header "Content-Type: application/json" \
     --data-raw '{"mailer_otp_length":6,"mailer_templates_confirmation_content":"<h2>تأكيد بريدك الإلكتروني</h2><p>رمز التحقق الخاص بك: <strong>{{ .Token }}</strong></p>"}'
   ```

   مرجع العملية: [Update project's auth config](https://supabase.com/docs/reference/api/v1-update-auth-service-config). هذا لا يغيّر قالب تسجيل الدخول للمستخدمين الحاليين أو بقية إعدادات Auth.
5. من Authentication > URL Configuration أضف رابط الموقع المنشور إلى Site URL وRedirect URLs.
6. شغّل `SUPABASE_SETUP.sql` في SQL Editor لإنشاء جدول النسخ الاحتياطي وسياسات RLS.
7. انشر Edge Function `delete-account` مع الأسرار `SUPABASE_URL` و`SUPABASE_SERVICE_ROLE_KEY` على الخادم فقط. لا تضع Service Role أو OpenAI API Key في ملفات الواجهة.
8. إعداد المساعد الذكي يحتاج نشر `road-ai-assistant` وإضافة `OPENAI_API_KEY` كـ Secret في Supabase Functions.
9. اختبر التسجيل بعنوان بريد جديد في صندوق وارد حقيقي: تأكد من وصول رسالة Confirm signup التي تحتوي رمزاً رقمياً من 6 أرقام، ثم أدخل الرمز وتأكد من اكتمال تسجيل الدخول. اختبر أيضاً انتهاء الرمز وعدم إمكان إعادة استخدامه، وتسجيل الخروج ثم الدخول مجدداً. لا يُعدّ البناء وحده اختباراً لإرسال البريد أو التحقق من الرمز.

**مهم:** بناء الملفات لا ينشر إعدادات Supabase أو الدوال تلقائياً. نفّذ الإعدادات من لوحة Supabase أو Management API كما هو موضح أعلاه.

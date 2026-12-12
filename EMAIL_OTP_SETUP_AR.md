# تفعيل التسجيل والتحقق برمز بريد من 6 أرقام

1. افتح مشروع Supabase المرتبط بالتطبيق.
2. من Authentication > Providers تأكد من تفعيل Email.
3. من Authentication > Email Templates > Confirm signup، استخدم محتوى يعرض الرمز الرقمي، مثلاً:

   ```html
   <h2>رمز تأكيد حسابك: {{ .Token }}</h2>
   <p>أدخل الرمز في التطبيق لإكمال إنشاء الحساب.</p>
   ```

   استبدل رابط `{{ .ConfirmationURL }}` ولا تضعه في قالب تأكيد التسجيل. اضبط OTP Length على `6` من إعدادات مزود البريد. إذا أردت استمرار تسجيل الدخول الحالي برمز دون رابط، اضبط قالب Magic Link بالطريقة نفسها باستخدام `{{ .Token }}`.
4. من Authentication > URL Configuration أضف رابط الموقع المنشور إلى Site URL و Redirect URLs.
5. شغّل `SUPABASE_SETUP.sql` في SQL Editor لإنشاء جدول النسخ الاحتياطي وسياسات RLS.
6. انشر Edge Function `delete-account` مع الأسرار `SUPABASE_URL` و`SUPABASE_SERVICE_ROLE_KEY` على الخادم فقط. لا تضع Service Role أو OpenAI API Key في ملفات الواجهة.
7. إعداد المساعد الذكي يحتاج نشر `road-ai-assistant` وإضافة `OPENAI_API_KEY` كـ Secret في Supabase Functions.
8. التسجيل يرسل رمز تأكيد إلى البريد، ويُتحقق منه بنوع `signup`. يمكن إعادة الإرسال بعد انتظار 60 ثانية. اختبر التسجيل ببريد جديد، والرمز الخاطئ والمنتهي، والبريد المسجل، ثم تسجيل الدخول. Supabase يتحكم في مدة صلاحية الرمز ومعدل الإرسال.

**مهم:** بناء الملفات لا ينشر إعدادات Supabase أو الدوال تلقائياً. يجب تنفيذ الخطوات السابقة داخل لوحة Supabase.

# تفعيل تسجيل الدخول برمز بريد من 6 أرقام

1. افتح مشروع Supabase المرتبط بالتطبيق.
2. من Authentication > Providers تأكد من تفعيل Email.
3. من Authentication > Email Templates افتح قالب Magic Link / Confirm signup واجعل محتوى الرسالة يعرض الرمز باستخدام `{{ .Token }}` بدلاً من الاعتماد على رابط فقط.
4. من Authentication > URL Configuration أضف رابط الموقع المنشور إلى Site URL و Redirect URLs.
5. شغّل `SUPABASE_SETUP.sql` في SQL Editor لإنشاء جدول النسخ الاحتياطي وسياسات RLS.
6. انشر Edge Function `delete-account` مع الأسرار `SUPABASE_URL` و`SUPABASE_SERVICE_ROLE_KEY` على الخادم فقط. لا تضع Service Role أو OpenAI API Key في ملفات الواجهة.
7. إعداد المساعد الذكي يحتاج نشر `road-ai-assistant` وإضافة `OPENAI_API_KEY` كـ Secret في Supabase Functions.
8. اختبر إنشاء حساب جديد، إرسال الرمز، انتهاء/إعادة استخدام الرمز، تسجيل الخروج، ثم تسجيل الدخول من جهاز آخر. Supabase يتحكم في مدة صلاحية الرمز ومعدل الإرسال.

**مهم:** بناء الملفات لا ينشر إعدادات Supabase أو الدوال تلقائياً. يجب تنفيذ الخطوات السابقة داخل لوحة Supabase.

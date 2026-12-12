# تفعيل إنشاء الحساب وتسجيل الدخول برمز بريد من 6 أرقام

1. افتح مشروع Supabase المرتبط بالتطبيق.
2. من Authentication > Providers تأكد من تفعيل Email.
3. عند إنشاء حساب جديد، أدخل البريد وكلمة المرور؛ يرسل التطبيق رمز تأكيد التسجيل ثم يستعمل `verifyOtp` بنوع `signup`. لتسجيل الدخول إلى حساب موجود، اختر تسجيل الدخول بالبريد.
4. من Authentication > Email Templates افتح قالب Confirm signup واجعل محتوى الرسالة يعرض `{{ .Token }}` بدلاً من `{{ .ConfirmationURL }}`.
5. اضبط Email OTP Length على 6. إعداد Supabase المحلي يستخدم `otp_length = 6` وقالب `supabase/templates/confirmation.html` من `supabase/config.toml`؛ يلزم تطبيق الإعدادات على المشروع المستضاف بشكل منفصل.
6. من Authentication > URL Configuration أضف رابط الموقع المنشور إلى Site URL و Redirect URLs.
7. شغّل `SUPABASE_SETUP.sql` في SQL Editor لإنشاء جدول النسخ الاحتياطي وسياسات RLS.
8. انشر Edge Function `delete-account` مع الأسرار `SUPABASE_URL` و`SUPABASE_SERVICE_ROLE_KEY` على الخادم فقط. لا تضع Service Role أو OpenAI API Key في ملفات الواجهة.
9. إعداد المساعد الذكي يحتاج نشر `road-ai-assistant` وإضافة `OPENAI_API_KEY` كـ Secret في Supabase Functions.
10. اختبر إنشاء حساب جديد، إرسال الرمز، انتهاء/إعادة استخدام الرمز، تسجيل الخروج، ثم تسجيل الدخول من جهاز آخر. Supabase يتحكم في مدة صلاحية الرمز ومعدل الإرسال.

**مهم:** بناء الملفات لا ينشر إعدادات Supabase أو الدوال تلقائياً. يجب تنفيذ الخطوات السابقة داخل لوحة Supabase.

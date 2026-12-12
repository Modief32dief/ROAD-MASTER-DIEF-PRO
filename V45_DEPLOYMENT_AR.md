# دليل نشر ROAD CALCULATOR PRO V45 — مشروع مستقل جديد

> هذا الإصدار لا يستخدم مشروع Supabase السابق. لا تضع مفاتيح سرية داخل ملفات الواجهة أو GitHub.

## 1) إنشاء مشروع Supabase جديد
1. أنشئ مشروعاً جديداً باسم `ROAD-CALCULATOR-PRO-V45`.
2. من Project Settings > API انسخ Project URL وPublishable key (أو anon public key القديم).
3. افتح SQL Editor ونفّذ ملف `SUPABASE_SETUP.sql` مرة واحدة.
4. من Authentication > Providers فعّل Email.
5. من Authentication > Email Templates تأكد أن قالب الرسالة يعرض `{{ .Token }}`.
6. اضبط طول OTP على 6 أرقام من إعدادات Auth، ثم اضبط SMTP مخصصاً من Authentication > SMTP Settings قبل الإطلاق العام.
7. من Authentication > URL Configuration أضف رابط Netlify المنشور إلى Site URL وRedirect URLs.

## 2) إعداد Netlify (النشر الأساسي)
ارفع مجلد المشروع `ROAD-CALCULATOR-PRO` إلى GitHub ثم اربط المستودع في Netlify. لا ترفع `node_modules` أو ملف `.env`.

إعدادات البناء في `netlify.toml` تلقائية:
- Build command: `REQUIRE_CONFIG=1 npm run build`
- Publish directory: `www`
- Node: 20

أضف متغيرات البيئة في Netlify > Site configuration > Environment variables:
- `SUPABASE_URL` = رابط مشروع V45 الجديد.
- `SUPABASE_PUBLISHABLE_KEY` = Publishable key أو anon public key.
- `SUPABASE_REQUIRE_ACCOUNT` = `1`.

إذا لم تضف القيم الصحيحة فسيفشل بناء الإنتاج عمداً بدلاً من نشر تطبيق غير مربوط أو مربوط بمشروع قديم. لا تضف `service_role` أو `OPENAI_API_KEY` إلى متغيرات الواجهة التي تُضمّن في الموقع.

## 3) نشر وظائف Supabase
من مجلد المشروع ثبّت Supabase CLI وسجّل الدخول ثم اربط معرف المشروع الجديد:

```bash
supabase login
supabase link --project-ref YOUR_NEW_PROJECT_REF
supabase functions deploy road-ai-assistant
supabase functions deploy delete-account
```

اضبط أسرار الخادم فقط:

```bash
supabase secrets set OPENAI_API_KEY=YOUR_OPENAI_API_KEY
supabase secrets set OPENAI_MODEL=gpt-4o-mini
supabase secrets set SUPABASE_SERVICE_ROLE_KEY=YOUR_SERVICE_ROLE_KEY
```

لا تضع هذه القيم في `app-config.json` أو `app-config.js` أو GitHub repository. `SUPABASE_SERVICE_ROLE_KEY` مطلوب لوظيفة حذف الحساب فقط.

## 4) اختبار قبل الإعلان عن الإطلاق
- افتح رابط Netlify بعد نجاح البناء.
- اختبر إرسال رسالة OTP إلى بريد تملكه وتأكد أنها تحتوي 6 أرقام.
- استخدم الرمز مرة واحدة ثم تحقق أن إعادة استخدامه مرفوضة.
- اختبر تسجيل الخروج والدخول مرة أخرى.
- ارفع بيانات تجريبية ثم استعدها.
- اختبر بحسابين مختلفين أن كل حساب يرى بياناته فقط (RLS).
- اختبر مساعد الذكاء الاصطناعي بعد نشر Edge Function وإضافة `OPENAI_API_KEY`.
- اختبر حذف الحساب بحساب تجريبي فقط؛ العملية نهائية.

## 5) حدود ما هو جاهز
وجود ملفات SQL أو Edge Functions في المستودع لا يعني أنها نُشرت. تفعيل SMTP، تنفيذ SQL، نشر الوظائف، إضافة أسرار الخادم، واختبارات الحسابات تتم داخل مشروع Supabase الجديد ولا يمكن إتمامها من ملفات ZIP وحدها.

# إصلاح حزمة Supabase — V48.0.0

- أُنشئ الملف `supabase.bundle.js` محلياً من محول REST/Auth الموجود في `supabase-rest-fallback.js`.
- نُسخ الملف إلى `www/supabase.bundle.js` وأُعيد تجهيز مجلد `www` بنجاح.
- الحزمة الحالية محول توافق خفيف لواجهات التطبيق المستخدمة (Auth OTP والجلسات وPostgREST وEdge Functions)، وليست حزمة `@supabase/supabase-js` الرسمية.
- عند توفر اتصال npm، ينشئ الأمر `npm run build:supabase` الحزمة الرسمية من `supabase-bridge.js` ويستبدل محول التوافق.
- لم يتم الاتصال بمشروع Supabase حقيقي أو اختبار إرسال OTP/المزامنة؛ إعدادات المشروع في `app-config.json` فارغة، لذلك يلزم إدخال Project URL وPublishable/anon key.
- اختبار `build-web.mjs` نجح وتحقق من 379 مرجعاً محلياً و28 ملف بناء مطلوباً.
- فحص `verify-build-output.mjs` لم ينجح كاختبار إصدار نهائي لأن `app-config.js` لا يفرض تسجيل الدخول دون إعداد بيانات Supabase الفعلية. لا يعني ذلك أن الاتصال السحابي تم اختباره.

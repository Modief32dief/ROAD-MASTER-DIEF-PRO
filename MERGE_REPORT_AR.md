# تقرير دمج ROAD CALCULATOR PRO ULTIMATE — V43.1

## الملفات التي تم الدمج منها
- نسخة V43.1 الأحدث: الأساس المعتمد للمشروع.
- نسخة OTP UPDATE: تم الاحتفاظ بدليل إعداد OTP ذي الستة أرقام ودمجه مع النسخة الأحدث.

## المكونات الموجودة في النسخة الموحدة
- تسجيل دخول بالبريد الإلكتروني عبر Supabase Auth باستخدام رمز OTP من 6 أرقام (`signInWithOtp` و`verifyOtp`).
- جلسات دخول محفوظة عبر Supabase JS، مع تسجيل الخروج.
- ملفات SQL لجداول بيانات المستخدم والمزامنة وسياسات RLS.
- Edge Functions للمساعد الذكي `road-ai-assistant` وحذف الحساب `delete-account`.
- مساعد الذكاء الاصطناعي يحتاج نشر الوظيفة وإضافة `OPENAI_API_KEY` كسرّ في Supabase؛ المفتاح لا يوضع في ملفات المتصفح.
- حاسبات أشكال ومساحات ومحيطات وحجوم وقطاعات طرق في V43.
- إعداد بناء Netlify إلى `www`، وملفات Service Worker وترويسات منع التخزين القديم.
- جسر AdMob وإعدادات Android/iOS. AdMob الأصلي لا يعرض إعلانات الويب العادية.

## نتائج الفحص المنفذة
- `npm run check`: ناجح؛ تم فحص صياغة 15 ملف JavaScript ومراجع 11 ملف script في HTML.
- `npm run build:web`: ناجح؛ تم إنشاء مجلد `www` وملف إعدادات التشغيل.
- تحذير البناء: لم تكن حزمة `supabase.bundle.js` متاحة في بيئة الفحص لعدم تثبيت اعتماديات npm. ينشئها `npm run build` بعد تثبيت الحزم.

## خطوات لازمة قبل اعتبار الخدمات حية
1. شغّل `npm install` ثم `npm run build` في Netlify أو بيئة بناء متصلة بالإنترنت.
2. اضبط Supabase Email OTP على 6 أرقام، واستخدم `{{ .Token }}` في قالب البريد، واضبط SMTP موثوقاً.
3. راجع `SUPABASE_SETUP.sql` ثم شغّله في SQL Editor للمشروع الصحيح.
4. انشر `road-ai-assistant` و`delete-account`، واضبط `OPENAI_API_KEY` وبيانات Supabase كأسرار في Supabase Functions.
5. في Netlify استخدم Build command: `npm run build` وPublish directory: `www` وNode 20.
6. اختبر OTP والبريد والمزامنة والذكاء الاصطناعي من الموقع المنشور؛ لم يتم الوصول إلى حسابات Supabase أو Netlify لتنفيذ هذه الخطوات من داخل بيئة تجهيز الملفات.

## تنبيه أمان
مفتاح Supabase Publishable/anon مسموح في الواجهة. لا تضع `service_role` أو `OPENAI_API_KEY` أو أي سر خادم داخل `app-config.js` أو ملفات الواجهة أو GitHub.

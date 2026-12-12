# إعداد npm والبناء الاحترافي – V45.7

## المتطلبات
- Node.js 22.x
- npm 10 أو أحدث
- اتصال إنترنت أثناء تنزيل الحزم لأول مرة

## أول تثبيت على جهاز المطور
من داخل مجلد المشروع نفّذ:

```bash
node --version
npm --version
npm install --no-audit --no-fund
npm run lockfile
npm run doctor
npm run check
```

بعد نجاح الأوامر، ارفع ملف `package-lock.json` إلى GitHub. لا تنشئ هذا الملف يدوياً؛ يجب أن ينتجه npm حتى يحتوي على شجرة الاعتماديات الصحيحة وبيانات integrity.

## بناء نسخة الإنتاج
أضف في Netlify Environment Variables:
- `SUPABASE_URL`: رابط مشروع Supabase الجديد.
- `SUPABASE_PUBLISHABLE_KEY`: المفتاح العام Publishable أو anon القديم.
- `SUPABASE_REQUIRE_ACCOUNT`: القيمة `1`.

ثم نفّذ محلياً أو من Netlify:

```bash
npm run verify:release
```

يقوم الأمر بفحص بيئة Node/npm والحزم، ثم فحص الأكواد، ثم بناء Supabase وAdMob ونسخة الويب إلى `www`.

## معالجة أخطاء npm الشائعة
- `EAI_AGAIN` أو `ENOTFOUND`: مشكلة DNS/شبكة تمنع الوصول إلى `registry.npmjs.org`؛ جرّب شبكة أخرى أو DNS موثوقاً ثم أعد `npm install`.
- `ETIMEDOUT`: مهلة اتصال؛ أعد المحاولة بعد استقرار الشبكة.
- `ERESOLVE`: تعارض إصدارات؛ لا تستخدم `--force` أو `--legacy-peer-deps` قبل مراجعة التعارض.
- `EBADENGINE`: تأكد من استخدام Node 22 وnpm 10+.
- `esbuild` غير موجود: أعد `npm install`؛ لا تنسخ bundle فارغاً أو تجريبياً بدلاً منه.

## مهم
لا يوجد `package-lock.json` في هذه الحزمة لأن بيئة إعدادها لم تستطع الوصول إلى npm registry بسبب DNS. يجب توليده بالأمر أعلاه في بيئة متصلة، ثم حفظه في GitHub. لا يمكن تأكيد بناء الإنتاج أو تشغيل الخدمات السحابية قبل إتمام ذلك وإضافة إعدادات Supabase الفعلية.

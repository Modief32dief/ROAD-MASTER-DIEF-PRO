# حل مشكلة DNS وتنزيل حزم npm — ROAD CALCULATOR PRO V45.7

## لماذا أضفنا GitHub Actions؟
بيئة العمل الحالية لا تستطيع حل `registry.npmjs.org`، لذلك لا يمكنها تنزيل حزم npm مباشرة. أضفنا Workflow يعمل على Ubuntu مستضاف من GitHub، ويفحص DNS والاتصال بـ npm، ثم ينشئ `package-lock.json` ويثبت الحزم ويبني الموقع ويرفع نواتج البناء كـ Artifacts.

## إعداد GitHub مرة واحدة
من المستودع افتح:
`Settings → Secrets and variables → Actions → New repository secret`
وأضف القيمتين التاليتين من مشروع Supabase الجديد:

- `SUPABASE_URL`: رابط المشروع، مثل `https://PROJECT_REF.supabase.co`.
- `SUPABASE_PUBLISHABLE_KEY`: مفتاح Publishable العام الذي يبدأ عادةً بـ `sb_publishable_`، أو مفتاح anon القديم إذا كان المشروع يستخدمه.

لا تضف `service_role` أو `sb_secret` أو مفتاح OpenAI هنا كإعداد للواجهة. مفتاح OpenAI يجب أن يبقى داخل Secrets الخاصة بـ Supabase Edge Functions.

## تشغيل البناء
1. ارفع محتويات مجلد المشروع إلى مستودع GitHub، مع مجلد `.github`.
2. افتح تبويب `Actions`.
3. اختر `ROAD CALCULATOR PRO - Network Install and Production Build`.
4. اضغط `Run workflow`.
5. عند النجاح افتح تفاصيل التشغيل، ثم قسم `Artifacts` لتنزيل `road-calculator-pro-www` أو `road-calculator-pro-package-lock`.

يمكنك أيضاً تشغيله تلقائياً مع كل Push إلى `main` أو `master`.

## إعداد Netlify
في إعدادات الموقع اجعل:
- Build command: `npm run install:ci && npm run verify:release`
- Publish directory: `www`
- Node version: `22`

وأضف في Netlify نفس متغيري `SUPABASE_URL` و`SUPABASE_PUBLISHABLE_KEY`، وكذلك `SUPABASE_REQUIRE_ACCOUNT=1`.

## حدود الاختبار
نجاح GitHub Actions يثبت أن DNS وتنزيل الحزم والبناء نجحوا داخل بيئة GitHub لهذا التشغيل. لا يعني ذلك وحده أن تسجيل الدخول أو إرسال OTP أو وظيفة الذكاء الاصطناعي أو الإعلانات قد اختُبرت مع حسابات وخدمات الإنتاج.

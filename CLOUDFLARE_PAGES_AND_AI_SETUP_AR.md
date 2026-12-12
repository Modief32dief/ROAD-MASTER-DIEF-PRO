# ربط ROAD MANAGER PRO V79 مع Supabase وCloudflare Pages وOpenAI

هذه النسخة تحتفظ بأقسام التطبيق وملفاته وأصوله. التطبيق يفتح كضيف دون إجبار المستخدم على تسجيل الدخول؛ تسجيل الدخول اختياري للمزامنة السحابية، ومطلوب حالياً فقط لاستخدام المساعد الذكي وحفظ/استعادة البيانات المرتبطة بالحساب.

## بيانات Supabase المجهزة

- Project Ref: `nhbahjwekwefeigdntcp`
- Project URL: `https://nhbahjwekwefeigdntcp.supabase.co`
- المفتاح الموجود في `app-config.json` هو Publishable Key عام ومخصص للواجهة.
- عنوان REST API ليس مطلوباً في إعداد الواجهة؛ لا تضف `/rest/v1/` إلى Project URL.
- لا تضع `service_role` أو `sb_secret_` أو مفتاح OpenAI في ملفات الواجهة.

## 1) تجهيز قاعدة بيانات Supabase

المشروع يحتوي على ملفات migrations في `supabase/migrations/` وملفات SQL الأصلية في جذر المشروع. راجعها قبل التنفيذ، ثم من جهاز به Supabase CLI:

```bash
supabase login
supabase link --project-ref nhbahjwekwefeigdntcp
supabase db push
```

بديل لوحة التحكم: افتح مشروع Supabase ثم SQL Editor وشغّل ملفات SQL الأصلية بالترتيب الموضح في `DEPLOYMENT_GUIDE_AR.md`. لا تشغّل مسار CLI وSQL اليدوي معاً حتى لا تكرر تطبيق المخطط.

## 2) إعداد المصادقة الاختيارية

من Supabase Dashboard > Authentication > URL Configuration:
- أضف رابط Cloudflare Pages النهائي إلى Site URL.
- أضف رابط Pages وأي نطاق مخصص إلى Redirect URLs.
- فعّل Email OTP واضبط SMTP إنتاجياً قبل الإطلاق العام.

عدم تسجيل الدخول لا يمنع فتح التطبيق أو استخدام أدواته المحلية. تسجيل الدخول مطلوب للمزامنة السحابية والمساعد الذكي في الإعداد الحالي.

## 3) نشر الواجهة على Cloudflare Pages

### الخيار الأسهل: ربط GitHub

أنشئ Pages project واربط مستودع GitHub:
- Production branch: `main`
- Framework preset: `None`
- Build command: `npm run install:ci && npm run verify:release`
- Build output directory: `www`
- Node.js version: `22`

أضف متغيرات البناء التالية:
- `SUPABASE_URL` = `https://nhbahjwekwefeigdntcp.supabase.co`
- `SUPABASE_PUBLISHABLE_KEY` = Publishable Key الموجود في `app-config.json`.

ملفا `_redirects` و`_headers` موجودان ويُنسخان إلى مجلد `www` عند البناء.

### خيار النشر من GitHub Actions

أضيف سير عمل يدوي باسم `Deploy ROAD MANAGER PRO to Cloudflare Pages` في `.github/workflows/deploy-cloudflare-pages.yml`. من إعدادات المستودع GitHub > Settings > Secrets and variables > Actions أضف:

**Repository secrets:**
- `CLOUDFLARE_API_TOKEN`: API Token بصلاحية Cloudflare Pages: Edit للحساب الصحيح.
- `CLOUDFLARE_ACCOUNT_ID`: معرّف حساب Cloudflare.
- `SUPABASE_PUBLISHABLE_KEY`: مفتاح Supabase العام نفسه الموجود في `app-config.json`.

**Repository variable:**
- `CF_PAGES_PROJECT`: اسم مشروع Pages كما أنشأته في Cloudflare، وليس رابط الموقع.

بعدها افتح GitHub > Actions > `Deploy ROAD MANAGER PRO to Cloudflare Pages` > Run workflow. لا تستخدم طريقة Git integration وطريقة Actions معاً إلا إذا كنت تقصد نشرين منفصلين.

## 4) ربط OpenAI بالمساعد الهندسي

المساعد موجود في `supabase/functions/road-ai-assistant/index.ts` ويستدعي OpenAI من جهة الخادم. لا تضع مفتاح OpenAI في `app-config.js` أو `app-config.json` أو Cloudflare Pages Variables.

من GitHub > Settings > Secrets and variables > Actions أضف:
- `SUPABASE_ACCESS_TOKEN`: Personal Access Token من Supabase.
- `OPENAI_API_KEY`: مفتاح API من OpenAI.
- `ALLOWED_ORIGINS`: رابط Pages النهائي، مثال `https://اسم-المشروع.pages.dev`، ويمكن إضافة النطاق المخصص مفصولاً بفاصلة. اكتب Origins فقط دون مسارات.

ثم شغّل GitHub Actions workflow باسم `Deploy ROAD MANAGER PRO Supabase Edge Functions`. سينشر الدوال الثلاث ويضبط أسرار OpenAI وOrigins على Supabase.

دالة المساعد تتحقق من جلسة Supabase (`verify_jwt = true`)؛ لذلك يفتح التطبيق للضيف، لكن يجب تسجيل الدخول لاستخدام المساعد الذكي في هذا الإصدار. هذا مقصود لحماية مفتاح OpenAI من الاستهلاك العام غير المصرح به.

## 5) اختبار ما بعد النشر

1. افتح رابط Pages في نافذة خاصة: يجب أن يفتح التطبيق دون تسجيل دخول.
2. جرّب عدة أقسام وحاسبات محلية دون تسجيل الدخول.
3. سجّل الدخول اختيارياً، ثم اختبر مزامنة بيانات تجريبية.
4. اختبر المساعد الهندسي بعد نشر Edge Function وإضافة مفتاح OpenAI.
5. عند فشل المساعد، راجع Supabase > Edge Functions > Logs.

## ما لا يمكن تنفيذه من ملف ZIP وحده

تم تجهيز إعدادات المشروع وسير عمل النشر. لم يتم إنشاء Pages project أو نشر الموقع، ولم تُطبّق migrations أو تُنشر Edge Functions، لأن ذلك يتطلب صلاحيات حساباتك وأسرارها. لا ترسل مفاتيح OpenAI أو Cloudflare الخاصة في المحادثة؛ أضفها مباشرة إلى GitHub Secrets كما هو موضح أعلاه.

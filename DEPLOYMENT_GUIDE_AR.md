# دليل تجهيز ونشر ROAD MANAGER PRO V79

تم تجهيز ملفات المشروع للنشر على Supabase وCloudflare Pages وربط مساعد OpenAI من جهة الخادم. لا يحتوي المستودع على مفتاح OpenAI السري أو service-role.

## بيانات المشروع
- Supabase Project Ref: `nhbahjwekwefeigdntcp`
- Project URL: `https://nhbahjwekwefeigdntcp.supabase.co`
- مفتاح المتصفح: Publishable key الموجود في `app-config.json`، وهو مفتاح عام مصمم للاستخدام في الواجهة.
- لا تضع `OPENAI_API_KEY` أو `service_role` أو `sb_secret_` في `app-config.json` أو أي ملف JavaScript أو متغير Cloudflare عام.

## 1. إعداد Supabase Database

المشروع يحتوي على ملفات SQL الأصلية، وتم ترتيب نسخ منها في `supabase/migrations/` بالتسلسل التالي:
1. `20260101000000_initial_schema.sql`
2. `20260101001000_cloud_sync_production.sql`
3. `20260101002000_access_control.sql`
4. `20260101003000_campaign_queue.sql`
5. `20260101004000_secure_campaign_rpc.sql`
6. `20260101005000_campaign_lifecycle.sql`
7. `20260101006000_campaign_audit.sql`

من جهاز عليه Supabase CLI، وبعد مراجعة الملفات، يمكن تشغيل:

```bash
supabase login
supabase link --project-ref nhbahjwekwefeigdntcp
supabase db push
```

بديل بدون CLI: افتح Supabase Dashboard للمشروع ثم SQL Editor وشغّل ملفات SQL الأصلية بالترتيب: `SUPABASE_SETUP.sql` ثم `SUPABASE_V48_PRODUCTION_MIGRATION.sql` ثم ملفات V64 وV65 وV66 وV67 وV68. لا تشغّل المسارين معاً حتى لا تكرر تطبيق المخطط.

## 2. إعداد تسجيل الدخول

من Supabase Dashboard > Authentication > URL Configuration:
- أضف رابط Cloudflare Pages النهائي إلى Site URL.
- أضف رابط Cloudflare Pages وأي نطاق مخصص إلى Redirect URLs.
- فعّل طريقة تسجيل الدخول بالبريد/OTP التي يستخدمها التطبيق، واضبط SMTP إنتاجياً قبل الإطلاق العام حتى لا تعتمد على حدود البريد التجريبية.

## 3. نشر الواجهة على Cloudflare Pages

أنشئ Pages project واربط مستودع GitHub:
- Production branch: `main`
- Framework preset: `None`
- Build command: `npm run install:ci && npm run verify:release`
- Build output directory: `www`
- Node version: `22`

أضف Build Environment Variables:
- `SUPABASE_URL` = `https://nhbahjwekwefeigdntcp.supabase.co`
- `SUPABASE_PUBLISHABLE_KEY` = المفتاح العام نفسه الموجود في `app-config.json` (لا تستخدم secret/service role)
- تسجيل الدخول اختياري لفتح التطبيق واستخدام الأدوات المحلية (`requireAccount: false`). يلزم تسجيل الدخول فقط للمزامنة السحابية والمساعد الذكي في الإعداد الحالي. لا تضبط `SUPABASE_REQUIRE_ACCOUNT=1` لأن التطبيق مُعدّ لفتح وضع الضيف.

إعدادات Cloudflare Pages تستخدم ملفات `_redirects` و`_headers`، ومجلد النشر هو `www`.

## 4. ربط OpenAI ونشر Edge Functions

مفتاح OpenAI يجب أن يبقى داخل Supabase Function Secrets فقط. بعد إنشاء Cloudflare Pages ومعرفة النطاق النهائي:

في GitHub Repository > Settings > Secrets and variables > Actions أضف:
- `SUPABASE_ACCESS_TOKEN`: رمز وصول شخصي من Supabase.
- `OPENAI_API_KEY`: مفتاح API من OpenAI.
- `ALLOWED_ORIGINS`: النطاقات المسموح بها مفصولة بفواصل، مثال: `https://YOUR-PROJECT.pages.dev,https://www.example.com`؛ اكتب النطاقات الفعلية فقط دون مسارات أو شرطة مائلة في النهاية.

بعد ذلك افتح GitHub > Actions > `Deploy ROAD MANAGER PRO Supabase Edge Functions` > Run workflow. سيضبط الأسرار وينشر:
- `road-ai-assistant`
- `delete-account`
- `queue-notification-campaign`

دالة المساعد تتحقق من جلسة Supabase وتستخدم `OPENAI_API_KEY` من الخادم. لا تضف مفتاح OpenAI إلى Cloudflare Pages Variables أو ملفات التطبيق.

## 5. اختبارات ما بعد النشر
1. افتح رابط Pages وتأكد من عدم ظهور صفحة بيضاء.
2. أنشئ حساباً/سجّل الدخول من التطبيق.
3. جرّب المزامنة السحابية ببيانات اختبار غير مهمة أولاً.
4. جرّب سؤالاً في المساعد الهندسي.
5. افحص Supabase > Edge Functions > Logs عند فشل المساعد.
6. اختبر استعادة نسخة احتياطية قبل استخدام بيانات تشغيل حقيقية.

## حدود ما تم إنجازه
تم إعداد الملفات، وربط إعدادات الواجهة بالمشروع المحدد، وإضافة ملفات migrations وسير عمل نشر Edge Functions. لم يتم الدخول إلى حسابات Supabase أو Cloudflare أو OpenAI، ولم يتم إنشاء Pages project أو تشغيل migrations أو نشر الدوال من هذه البيئة. الإكمال الفعلي يتطلب تنفيذ خطوات الحسابات أعلاه وإضافة الأسرار بنفسك.

# إعداد الإنترنت وتسجيل الدخول والإعلانات عبر GitHub

## ارفع المشروع أولاً
ارفع محتويات مجلد `work_root` إلى جذر المستودع على GitHub (لا ترفع مجلد work_root نفسه كطبقة داخلية). يجب أن يظهر `package.json` و`index.html` ومجلد `.github` مباشرة في الصفحة الرئيسية للمستودع.

## إعداد Supabase الحالي (V79)
المشروع مضبوط على:
- `SUPABASE_URL`: `https://nhbahjwekwefeigdntcp.supabase.co`
- `SUPABASE_PUBLISHABLE_KEY`: المفتاح العام الموجود في `app-config.json`.

تسجيل الدخول اختياري لفتح التطبيق واستخدام الأدوات المحلية. يلزم تسجيل الدخول فقط للمزامنة السحابية والمساعد الذكي. لا تضع `service_role` أو `sb_secret` أو كلمة مرور قاعدة البيانات في ملفات الواجهة أو إعدادات البناء العامة.

## أسرار نشر Supabase وOpenAI
لـ GitHub Actions الخاص بنشر Edge Functions، أضف:
- `SUPABASE_ACCESS_TOKEN`
- `OPENAI_API_KEY`
- `ALLOWED_ORIGINS` (عنوان Cloudflare Pages الفعلي وأي نطاق مخصص، مفصولان بفاصلة).

ثم شغّل workflow باسم `Deploy ROAD MANAGER PRO Supabase Edge Functions`.

## أسرار نشر Cloudflare Pages عبر Actions
أضف:
- Secret: `CLOUDFLARE_API_TOKEN`
- Secret: `CLOUDFLARE_ACCOUNT_ID`
- Secret: `SUPABASE_PUBLISHABLE_KEY`
- Repository variable: `CF_PAGES_PROJECT` (اسم مشروع Cloudflare Pages).

ثم شغّل workflow باسم `Deploy ROAD MANAGER PRO to Cloudflare Pages`. ويمكن بدلاً من ذلك ربط GitHub مباشرة من لوحة Cloudflare Pages واستخدام إعدادات البناء في `CLOUDFLARE_PAGES_AND_AI_SETUP_AR.md`.

## قاعدة بيانات Supabase
الكود يتوقع جدول `public.road_user_data` مع سياسات RLS تحصر كل صف في `auth.uid() = user_id`. راجع ملف `SUPABASE_SETUP.sql` وتعليمات `SUPABASE_ACTIVATION_AR.md`. لا تشغّل SQL على مشروع قائم دون مراجعة حالته أولاً. اضبط قالب رسالة البريد في Supabase ليعرض رمز OTP إذا كان التطبيق يطلب رمزاً رقمياً.

## الإعلانات والدخل
- بناء Android التجريبي يستخدم معرفات Google الاختبارية، ولا يحقق أرباحاً.
- بناء Android Release يستخدم معرفات AdMob الإنتاجية الموجودة في `admob-config.json` و`admob-bridge.js`. يجب التأكد أنها تخص حسابك وتطبيقك الصحيحين قبل النشر.
- يلزم حساب AdMob مقبول ومكتمل بيانات الدفع والتحقق، وربط التطبيق والوحدات الإعلانية، ومراجعة سياسة الخصوصية والموافقة/UMP وملف `app-ads.txt`. وجود الأكواد وحده لا يضمن عرض الإعلانات أو الأرباح. لا تنقر على إعلاناتك الحقيقية ولا تختبرها إلا بمعرفات الاختبار.
- نسخة GitHub Pages/الويب لا تعرض إعلانات AdMob؛ التكامل الحالي مخصص لتطبيق Android الأصلي. دعم AdMob على iOS يحتاج إعداداً واختباراً منفصلين.

## الملفات الناتجة
- Workflow `Build Android debug APK (Google test ads)`: APK تجريبي بإعلانات اختبارية.
- Workflow Pages: نشر نسخة الويب المجانية.
- Workflow Android Release: يتطلب أسرار توقيع Android الأربعة قبل إنتاج APK/AAB موقّع.

## تنبيه مهم
حتى بعد نجاح البناء، يجب اختبار إرسال OTP وتأكيده والمزامنة وعزل بيانات المستخدمين على مشروع Supabase الحقيقي. لا تعتبر التطبيق جاهزاً للإطلاق العام قبل ذلك.

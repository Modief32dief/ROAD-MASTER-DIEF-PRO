# تفعيل تسجيل الدخول برمز من 6 أرقام عبر Supabase

## ما تم تغييره في التطبيق
- المستخدم يكتب البريد الإلكتروني ثم يضغط «إرسال رمز التحقق».
- Supabase Auth يرسل رمزاً رقمياً من 6 أرقام.
- المستخدم يدخل الرمز ويضغط «تأكيد الرمز وتسجيل الدخول».
- التحقق يتم عبر `auth.verifyOtp`؛ الرمز أحادي الاستخدام ولا يمكن إعادة استخدامه بعد نجاح التحقق.
- يتم حفظ جلسة المستخدم بشكل آمن بواسطة Supabase JS، ولا نضع Service Role أو أي مفتاح سري في ملفات الواجهة.

## إعدادات لوحة Supabase المطلوبة
1. افتح مشروعك `ROAD-CALCULATOR-PRO-V45`.
2. افتح Authentication ثم Providers ثم Email، وتأكد من تفعيل Email provider وConfirm email.
3. من إعدادات البريد اضبط OTP Length على `6` واضبط انتهاء الصلاحية على 5 إلى 10 دقائق.
4. يستخدم التطبيق `auth.signUp` لإنشاء الحساب مع كلمة مرور، ثم يستخدم قالب **Confirm signup** لتأكيد البريد. بعد التسجيل أدخل الرمز في التطبيق للتحقق باستخدام النوع `signup`. إذا كان محرر القالب للقراءة فقط، استخدم Management API المدعوم أدناه بدلاً منه. يحافظ ذلك على طريقة دخول المستخدمين الحاليين، الذين يستمرون باستخدام قالب **Magic link or OTP**.

   استخدم Project Ref ورمز وصول شخصي لـ Supabase Management API من بيئتك المحلية الآمنة فقط؛ لا ترسل الرمز ولا تحفظه في التطبيق أو المستودع. هذا الطلب يحدّث إعداد OTP ومحتوى قالب التسجيل فقط:

   ```sh
   curl --fail-with-body --request PATCH \
     "https://api.supabase.com/v1/projects/${PROJECT_REF}/config/auth" \
     --header "Authorization: Bearer ${SUPABASE_ACCESS_TOKEN}" \
     --header "Content-Type: application/json" \
     --data-raw '{"mailer_otp_length":6,"mailer_templates_confirmation_content":"<h2>تأكيد بريدك الإلكتروني</h2><p>رمز التحقق الخاص بك: <strong>{{ .Token }}</strong></p>"}'
   ```

   مرجع العملية: [Update project's auth config](https://supabase.com/docs/reference/api/v1-update-auth-service-config). لا يغيّر هذا الطلب قالب المستخدمين الحاليين أو بقية إعدادات Auth.
5. اضبط SMTP مخصصاً موثوقاً قبل فتح التسجيل للجمهور؛ خدمة البريد الافتراضية محدودة ومخصصة للاختبار.
6. افتح SQL Editor وشغّل محتوى `SUPABASE_SETUP.sql` لإنشاء جداول المزامنة وملفات المستخدمين وسياسات RLS.
7. في إعدادات URL Configuration أضف رابط موقع Netlify إلى Site URL وRedirect URLs، مثل `https://YOUR-SITE.netlify.app/**`.

## النشر على Netlify
- اربط مستودع GitHub بالموقع.
- Build command: `REQUIRE_CONFIG=1 npm run build`
- Publish directory: `www`
- Node version: `20` (موجودة في `netlify.toml`).
- متغيرات البناء موجودة في `app-config.json` حالياً. يمكن بدلاً من ذلك استخدام `SUPABASE_URL` و`SUPABASE_PUBLISHABLE_KEY` كمتغيرات بيئة في Netlify.

## ملاحظات مهمة
- مفتاح `sb_publishable_...` مفتاح عام مخصص للواجهة، وليس مفتاحاً سرياً. لا تضع `service_role` أو Secret key في التطبيق أو GitHub.
- رمز OTP يُستهلك عند التحقق الناجح. هذا لا يعني منع المستخدم من تسجيل الدخول مستقبلاً؛ عند كل تسجيل دخول جديد يطلب رمزاً جديداً.
- أكمل اختباراً بعنوان تسجيل جديد في صندوق وارد حقيقي: تحقق من وصول رمز رقمي من 6 أرقام ثم من نجاح إدخاله في التطبيق. إعدادات المشروع والبناء وحدهما لا يثبتان أن البريد يصل أو أن التحقق يعمل.
- بناء التطبيق لا يطبّق إعدادات Supabase أو SQL تلقائياً؛ نفّذها يدوياً في لوحة المشروع أو عبر Management API كما هو موضح أعلاه.

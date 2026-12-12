# إعداد ربط مشروع Supabase الجديد — V45

هذا الإصدار مستقل ولا يحتوي على رابط أو مفتاح مشروع Supabase سابق.

1. أنشئ مشروع Supabase جديداً باسم `ROAD-CALCULATOR-PRO-V45`.
2. انسخ Project URL وPublishable key من إعدادات API.
3. أضفهما في Netlify Environment Variables باسم `SUPABASE_URL` و`SUPABASE_PUBLISHABLE_KEY`.
4. نفّذ `SUPABASE_SETUP.sql` في SQL Editor.
5. اتبع `V45_DEPLOYMENT_AR.md` لتفعيل OTP وSMTP ونشر Edge Functions.

لا تستخدم `service_role` أو `sb_secret_...` أو مفتاح OpenAI في ملفات الواجهة. هذه أسرار خادم فقط.

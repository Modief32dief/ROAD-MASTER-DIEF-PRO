# تفعيل الحسابات والذكاء الاصطناعي والنشر — V43.1

## 1) تسجيل الدخول بالبريد
- فعّل Email في Supabase Authentication.
- اسمح بإنشاء مستخدمين جدد إذا كنت تريد التسجيل التلقائي.
- اضبط قالب البريد على عرض `{{ .Token }}`، واجعل طول OTP يساوي 6 أرقام.
- أضف نطاق Netlify أو GitHub Pages إلى Site URL وRedirect URLs.
- راجع `EMAIL_OTP_SETUP_AR.md` للتفاصيل.

## 2) قاعدة البيانات
راجع `SUPABASE_SETUP.sql` وسياسات RLS الحالية. يجب أن يكون كل صف في `road_user_data` مقصوراً على المستخدم الذي يطابق `auth.uid()`. لا تعِد تشغيل SQL على مشروع قائم قبل مراجعة الجداول والسياسات.

## 3) الذكاء الاصطناعي
انشر `road-ai-assistant` و`delete-account` باستخدام Supabase CLI. أضف `OPENAI_API_KEY` كـ Secret لوظيفة الذكاء الاصطناعي فقط. لا تضع المفتاح أو Service Role في ملفات المتصفح أو GitHub Pages.

```bash
supabase link --project-ref vfdmnzylzccmcdggnlij
supabase secrets set OPENAI_API_KEY="YOUR_OPENAI_API_KEY"
supabase secrets set OPENAI_MODEL="gpt-4o-mini"
supabase functions deploy road-ai-assistant
supabase functions deploy delete-account
```

## 4) Netlify
- Base directory: فارغ إذا كان `package.json` في جذر المستودع.
- Build command: `npm run build`
- Publish directory: `www`
- Node: 20 أو أحدث متوافق مع الحزم.

## 5) GitHub Pages
يوجد Workflow في `.github/workflows/pages.yml` يبني `www` وينشره تلقائياً عند الدفع إلى فرع `main`. فعّل GitHub Pages من Settings > Pages واختر GitHub Actions.

## 6) الإعلانات
`npm run build` يستخدم وحدات Google التجريبية. `npm run build:release` يستخدم وحدات الإنتاج في `admob-config.json`. AdMob يعمل داخل تطبيق الهاتف الأصلي فقط؛ إعداد iOS يحتاج macOS وXcode، وإعداد Android يحتاج Android SDK/Gradle. لا تنقر على الإعلانات الحقيقية.

## 7) الاختبارات المطلوبة قبل الإطلاق
1. إرسال OTP لبريد جديد والتحقق من إنشاء الحساب.
2. استخدام الرمز مرة واحدة ثم التأكد من رفض إعادة استخدامه.
3. إعادة فتح التطبيق والتحقق من استمرار الجلسة.
4. تجربة مستخدمين مختلفين والتأكد من عزل بياناتهم عبر RLS.
5. تجربة رفع واستعادة النسخة الاحتياطية.
6. نشر Edge Functions واختبار AI وحذف الحساب.
7. اختبار الموقع على متصفحات وهواتف فعلية.

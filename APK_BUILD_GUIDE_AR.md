# دليل تجهيز APK - ROAD CALCULATOR PRO V42

## ما الذي تم تجهيزه؟
- إعداد Capacitor بهوية Android: `com.roadcalculator.pro`.
- إعداد `www` كمجلد أصول التطبيق.
- سكربت فحص ساكن لصياغة ملفات JavaScript ومراجع ملفات script داخل HTML.
- سير عمل GitHub Actions لإنشاء APK تجريبي (Debug) ورفعه كـ Artifact.

## إنشاء APK محلياً
1. ثبّت Node.js 22 أو أحدث، وJava 21، وAndroid Studio مع Android SDK.
2. من مجلد المشروع نفّذ:
   ```bash
   npm install
   npm run check
   npm run android:setup
   cd android
   ./gradlew assembleDebug
   ```
3. ستجد APK التجريبي في:
   `android/app/build/outputs/apk/debug/app-debug.apk`

## إنشاء APK عبر GitHub
1. ارفع المشروع إلى مستودع GitHub.
2. افتح تبويب Actions ثم اختر `Build Android APK` واضغط `Run workflow`.
3. بعد نجاح التشغيل نزّل Artifact باسم `road-calculator-pro-v42-debug-apk`.

## إصدار Release موقّع
ملف Debug ليس إصداراً للنشر على Google Play. لإنشاء Release موقّع، يلزم إنشاء keystore خاص بك وحفظ القيم التالية في GitHub Actions Secrets:
- `ANDROID_KEYSTORE_BASE64`
- `ANDROID_KEYSTORE_PASSWORD`
- `ANDROID_KEY_ALIAS`
- `ANDROID_KEY_PASSWORD`

ثم استخدم سكربت إعداد التوقيع وأمر Gradle `assembleRelease`. احتفظ بنسخة آمنة من keystore وكلمات مروره؛ فقدانها قد يمنع تحديث التطبيق المنشور بنفس هوية التوقيع.

## حدود الفحص
`npm run check` فحص ساكن للصياغة ومراجع ملفات JavaScript. لا يُعد اختباراً وظيفياً شاملاً لكل الحاسبات أو اتصال Supabase أو AdMob. يتطلب ذلك تشغيل التطبيق وبيئة Android فعلية وإعدادات الخدمة الحقيقية.

# دليل إصدار APK - ROAD MANAGER PRO

## ما الذي تم تجهيزه؟
- إعداد Capacitor بهوية Android: `com.roadcalculator.pro` والاسم الظاهر `ROAD MANAGER PRO`.
- إعداد `www` كمجلد أصول التطبيق.
- سكربت فحص ساكن لصياغة ملفات JavaScript ومراجع ملفات script داخل HTML.
- سير عمل GitHub Actions لإنشاء APK تجريبي (Debug) ورفعه على إصدار GitHub.

## إنشاء APK محلياً
1. ثبّت Node.js 22، وJava 21، وAndroid Studio مع Android SDK.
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

## تنزيل APK
يشغّل سير العمل `Build Android APK` اختبارات المشروع، ويبني APK ويختبر توقيعه، ثم ينشره على GitHub Release. رابط التنزيل المباشر الدائم:
`https://github.com/Modief32dief/ROAD-MASTER-DIEF-PRO/releases/latest/download/road-manager-pro.apk`

## إصدار Release موقّع
ملف Debug مناسب للتثبيت والاختبار المباشر فقط، وليس للنشر على Google Play أو تحديثات الإنتاج. لإنشاء Release موقّع، يلزم إنشاء keystore خاص بك وحفظ القيم التالية في GitHub Actions Secrets:
- `ANDROID_KEYSTORE_BASE64`
- `ANDROID_KEYSTORE_PASSWORD`
- `ANDROID_KEY_ALIAS`
- `ANDROID_KEY_PASSWORD`

ثم استخدم سكربت إعداد التوقيع وأمر Gradle `assembleRelease`. احتفظ بنسخة آمنة من keystore وكلمات مروره؛ فقدانها قد يمنع تحديث التطبيق المنشور بنفس هوية التوقيع.

## حدود الفحص
`npm run check` فحص ساكن للصياغة ومراجع ملفات JavaScript. لا يُعد اختباراً وظيفياً شاملاً لكل الحاسبات أو اتصال Supabase أو AdMob. يتطلب ذلك تشغيل التطبيق وبيئة Android فعلية وإعدادات الخدمة الحقيقية.

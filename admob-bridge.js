import { Capacitor } from '@capacitor/core';
import { AdMob, AdmobConsentStatus, BannerAdPosition, BannerAdSize } from '@capacitor-community/admob';
import config from './admob-config.json';

const testIds = {
  androidBanner: 'ca-app-pub-3940256099942544/6300978111',
  iosBanner: 'ca-app-pub-3940256099942544/2934735716',
  androidRewarded: 'ca-app-pub-3940256099942544/5224354917',
  iosRewarded: 'ca-app-pub-3940256099942544/1712485313'
};
const useTestAds = __USE_TEST_ADS__;
const platform = Capacitor.getPlatform();
const native = Capacitor.isNativePlatform();
let initialized = false;
let consentReady = false;
let consentInfo = null;
const bannerId = useTestAds
  ? (platform === 'ios' ? testIds.iosBanner : testIds.androidBanner)
  : (config.bannerAdUnitId || '');
const rewardedId = useTestAds ? (platform === 'ios' ? testIds.iosRewarded : testIds.androidRewarded) : (config.rewardedAdUnitId || '');

async function prepareConsent() {
  consentInfo = await AdMob.requestConsentInfo();
  if (consentInfo.isConsentFormAvailable && consentInfo.status === AdmobConsentStatus.REQUIRED) {
    consentInfo = await AdMob.showConsentForm();
  }
  consentReady = !!consentInfo.canRequestAds;
  if (!consentReady) throw new Error('لم تسمح حالة الموافقة بطلب الإعلانات.');
  if (!initialized) {
    await AdMob.initialize();
    initialized = true;
  }
}

async function startBanner() {
  if (!native) throw new Error('إعلانات AdMob متاحة داخل تطبيق الهاتف الأصلي فقط.');
  if (!bannerId) throw new Error('معرّف إعلان البانر غير مضبوط.');
  await prepareConsent();
  await AdMob.showBanner({ adId: bannerId, adSize: BannerAdSize.ADAPTIVE_BANNER, position: BannerAdPosition.BOTTOM_CENTER, margin: 0 });
  return { shown: true, mode: useTestAds ? 'test' : 'production' };
}

async function showPrivacyOptions() {
  if (!native) throw new Error('إعدادات الخصوصية للإعلانات متاحة داخل التطبيق الأصلي فقط.');
  await AdMob.requestConsentInfo();
  await AdMob.showPrivacyOptionsForm();
}

async function showRewarded() {
  if (!native) throw new Error('الإعلانات بمكافأة متاحة داخل تطبيق الهاتف الأصلي فقط.');
  if (!rewardedId) throw new Error('معرّف الإعلان بمكافأة غير مضبوط.');
  await prepareConsent();
  await AdMob.prepareRewardVideoAd({ adId: rewardedId, isTesting: useTestAds });
  return await AdMob.showRewardVideoAd();
}

window.REP_ADMOB = {
  isNative: () => native,
  adMode: useTestAds ? 'test' : 'production',
  startBanner,
  showPrivacyOptions,
  showRewarded
};

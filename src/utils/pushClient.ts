/**
 * Client-side Web Push subscription & favorite-streamer sync helper.
 */

export interface PushSubscribeResult {
  ok: boolean;
  pushActive?: boolean;
  reason?: 'unsupported' | 'denied' | 'ios-pwa' | 'error';
  messageAr?: string;
  messageEn?: string;
}

export function getBrowserUnlockGuide(lang: 'ar' | 'en'): {
  browserLabel: string;
  steps: string[];
  siteHost: string;
} {
  const ua = typeof navigator !== 'undefined' ? navigator.userAgent : '';
  const host = typeof window !== 'undefined' ? window.location.hostname : 'horus-gg.horusgg.workers.dev';
  const isAndroid = /Android/i.test(ua);
  const isIos = /iPad|iPhone|iPod/i.test(ua);
  const isSamsung = /SamsungBrowser/i.test(ua);
  const isEdge = /Edg/i.test(ua);

  if (isIos) {
    return {
      browserLabel: lang !== 'en' ? 'آيفون / Safari' : 'iPhone / Safari',
      siteHost: host,
      steps:
        lang !== 'en'
          ? [
              'اضغط زر المشاركة (Share) تحت ثم اختار "إضافة إلى الشاشة الرئيسية" (Add to Home Screen).',
              'افتح HORUS GG من الأيقونة اللي ظهرت على الشاشة الرئيسية.',
              'لو مرفوض قبل كده: افتح إعدادات الآيفون -> الإشعارات -> HORUS GG -> السماح بالإشعارات.',
            ]
          : [
              'Tap Share -> Add to Home Screen.',
              'Open HORUS GG from the Home Screen icon.',
              'If blocked: iPhone Settings -> Notifications -> HORUS GG -> Allow.',
            ],
    };
  }

  if (isAndroid && isSamsung) {
    return {
      browserLabel: lang !== 'en' ? 'متصفح سامسونج (أندرويد)' : 'Samsung Internet (Android)',
      siteHost: host,
      steps:
        lang !== 'en'
          ? [
              'اضغط القائمة (☰) تحت على اليمين/الشمال -> الإعدادات (Settings).',
              'ادخل المواقع والتنزيلات (Sites and downloads) -> الإشعارات (Notifications).',
              `ابحث عن ${host} واختار السماح (Allow).`,
            ]
          : [
              'Tap Menu (☰) -> Settings.',
              'Go to Sites and downloads -> Notifications.',
              `Find ${host} and set to Allow.`,
            ],
    };
  }

  if (isAndroid) {
    const browserName = isEdge ? 'Edge (Android)' : 'Chrome (Android)';
    return {
      browserLabel: lang !== 'en' ? `${browserName} — أندرويد` : browserName,
      siteHost: host,
      steps:
        lang !== 'en'
          ? [
              'اضغط على الأيقونة اللي جنب رابط الموقع فوق (أيقونة الإعدادات/الشرطتين أو القفل) -> الأذونات (Permissions) -> الإشعارات -> السماح.',
              `أو لو مش ظاهرة: افتح نقاط المتصفح (⋮) فوق -> الإعدادات -> إعدادات المواقع الإلكترونية (Site settings) -> الإشعارات -> المحظورة -> اضغط ${host} واختار السماح (Allow).`,
            ]
          : [
              'Tap the icon next to the URL bar -> Permissions -> Notifications -> Allow.',
              `Or open browser menu (⋮) -> Settings -> Site settings -> Notifications -> Blocked -> tap ${host} -> Allow.`,
            ],
    };
  }

  return {
    browserLabel: isEdge ? 'Microsoft Edge' : 'Chrome / Desktop',
    siteHost: host,
    steps:
      lang !== 'en'
        ? [
            'اضغط على أيقونة الإعدادات/القفل جنب رابط الموقع فوق.',
            'افتح الإشعارات (Notifications) واختار السماح (Allow) أو إعادة ضبط الإذن.',
          ]
        : [
            'Click the Settings/Lock icon next to the URL bar.',
            'Set Notifications to Allow (or Reset permission).',
          ],
  };
}

function urlBase64ToUint8Array(base64String: string): Uint8Array {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  const rawData = atob(base64);
  const outputArray = new Uint8Array(rawData.length);
  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

export function isWebPushSupported(): boolean {
  return (
    typeof window !== 'undefined' &&
    'serviceWorker' in navigator &&
    'PushManager' in window &&
    'Notification' in window
  );
}

export async function registerHorusServiceWorker(): Promise<ServiceWorkerRegistration | null> {
  if (!('serviceWorker' in navigator)) return null;
  try {
    return await navigator.serviceWorker.register('/sw.js', { scope: '/' });
  } catch {
    return null;
  }
}

export async function showDeviceNotification(
  title: string,
  body: string,
  icon = '/logo.png',
  url = '/streamers/all',
  tag = 'horus-live-notif'
): Promise<boolean> {
  if (typeof window === 'undefined' || !('Notification' in window) || Notification.permission !== 'granted') {
    return false;
  }
  try {
    if ('serviceWorker' in navigator) {
      const reg = (await navigator.serviceWorker.getRegistration('/')) || (await registerHorusServiceWorker());
      if (reg && 'showNotification' in reg) {
        await reg.showNotification(title, {
          body,
          icon,
          badge: '/favicon.png',
          tag,
          renotify: false,
          requireInteraction: false,
          vibrate: [200, 100, 200],
          dir: 'rtl',
          lang: 'ar',
          data: { url },
        } as NotificationOptions);
        return true;
      }
    }
    const n = new Notification(title, { body, icon, tag });
    n.onclick = () => {
      window.focus();
      n.close();
    };
    return true;
  } catch {
    return false;
  }
}

async function waitForActiveServiceWorker(reg: ServiceWorkerRegistration): Promise<ServiceWorkerRegistration> {
  if (reg.active) return reg;
  const sw = reg.installing || reg.waiting;
  if (!sw) return reg;
  await new Promise<void>((resolve) => {
    const timer = setTimeout(resolve, 6000);
    const onState = () => {
      if (sw.state === 'activated' || sw.state === 'redundant') {
        clearTimeout(timer);
        sw.removeEventListener('statechange', onState);
        resolve();
      }
    };
    sw.addEventListener('statechange', onState);
  });
  return reg;
}

export async function subscribeToFavoriteLivePush(favorites: string[]): Promise<PushSubscribeResult> {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    const isIos = /iPad|iPhone|iPod/.test(navigator.userAgent);
    return {
      ok: false,
      reason: isIos ? 'ios-pwa' : 'unsupported',
      messageAr: isIos
        ? 'على الآيفون لازم تدوس مشاركة (Share) ثم "إضافة إلى الشاشة الرئيسية" (Add to Home Screen) وتفتح الموقع منها عشان الإشعارات تشتغل.'
        : 'المتصفح ده أو الوضع الخفي (Incognito) مش بيدعم إشعارات الخلفية.',
      messageEn: isIos
        ? 'On iPhone, tap Share -> Add to Home Screen and open HORUS GG from there to enable push notifications.'
        : 'This browser or Incognito mode does not support Web Push notifications.',
    };
  }

  let perm = Notification.permission;
  if (perm === 'default') {
    try {
      perm = await Notification.requestPermission();
    } catch {
      perm = Notification.permission;
    }
  }
  if (perm === 'denied') {
    return {
      ok: false,
      reason: 'denied',
      messageAr:
        'إشعارات المتصفح محظورة للموقع ده. على الموبايل: افتح أيقونة الإعدادات جنب الرابط فوق ← Clear & reset (أو امسح Site settings) ثم حدّث الصفحة. على الكمبيوتر: افتح chrome://settings/content/notifications وأضف الموقع في Allowed.',
      messageEn: 'Notifications are blocked for this site — open Site Settings next to the URL bar and set Notifications to Allow.',
    };
  }
  if (perm !== 'granted') {
    return {
      ok: false,
      reason: 'denied',
      messageAr: 'محتاجه موافقتك على إذن الإشعارات عشان نقدر نبعتلك تنبيه.',
      messageEn: 'Notification permission is required to send live alerts.',
    };
  }

  if (!('serviceWorker' in navigator) || !('PushManager' in window)) {
    return {
      ok: true,
      pushActive: false,
      messageAr: 'تم تفعيل الإشعارات داخل المتصفح (متصفحك مش بيدعم إشعارات الخلفية والموقع مقفول).',
      messageEn: 'In-browser notifications enabled (background push is not supported by this browser).',
    };
  }

  try {
    const reg = await registerHorusServiceWorker();
    if (!reg) {
      return { ok: true, pushActive: false, messageAr: 'تعذر تسجيل Service Worker على هذا المتصفح.' };
    }
    const readyReg = await waitForActiveServiceWorker(reg);

    let sub = await readyReg.pushManager.getSubscription();
    if (!sub) {
      const keyRes = await fetch('/api/push-vapid-key');
      const keyJson = (await keyRes.json()) as { ok?: boolean; publicKey?: string };
      if (!keyJson?.publicKey) {
        return { ok: true, pushActive: false };
      }
      sub = await readyReg.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(keyJson.publicKey) as unknown as BufferSource,
      });
    }

    const res = await fetch('/api/push-subscribe', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ subscription: sub.toJSON(), favorites }),
    });
    return { ok: true, pushActive: res.ok };
  } catch (err) {
    const msg = err instanceof Error ? err.message : '';
    return {
      ok: true,
      pushActive: false,
      messageAr:
        /push service/i.test(msg)
          ? 'تم تفعيل التنبيهات جوه الموقع. (لو بتستخدم Brave فعّل "Use Google services for push messaging" من الإعدادات عشان إشعارات الخلفية).'
          : undefined,
    };
  }
}

export async function unsubscribeFromLivePush(): Promise<void> {
  if (!isWebPushSupported()) return;
  try {
    const reg = await navigator.serviceWorker.getRegistration('/');
    const sub = await reg?.pushManager.getSubscription();
    if (sub) {
      await fetch('/api/push-unsubscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ endpoint: sub.endpoint }),
      }).catch(() => undefined);
      await sub.unsubscribe().catch(() => undefined);
    }
  } catch {
    // ignore
  }
}

export async function syncPushFavorites(favorites: string[]): Promise<void> {
  if (!isWebPushSupported()) return;
  try {
    if (Notification.permission !== 'granted') return;
    if (localStorage.getItem('horus_live_notify_enabled') !== '1') return;
    const reg = await navigator.serviceWorker.getRegistration('/');
    const sub = await reg?.pushManager.getSubscription();
    if (!sub) return;
    await fetch('/api/push-favorites', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ subscription: sub.toJSON(), favorites }),
    });
  } catch {
    // ignore
  }
}

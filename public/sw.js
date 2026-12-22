self.addEventListener('install', () => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener('push', (event) => {
  let data = {
    title: 'SOBEK GG — بث مباشر',
    body: 'أحد صناع المحتوى المفضلين طلع لايف الآن!',
    icon: '/logo.png',
    url: '/streamers/all',
    tag: 'horus-live-push',
  };
  try {
    if (event.data) {
      const parsed = event.data.json();
      if (parsed && typeof parsed === 'object') {
        data = { ...data, ...parsed };
      }
    }
  } catch {
    try {
      const text = event.data ? event.data.text() : '';
      if (text) data.body = text;
    } catch {
      // ignore
    }
  }

  event.waitUntil(
    self.registration.showNotification(data.title, {
      body: data.body,
      icon: data.icon || '/logo.png',
      badge: '/favicon.png',
      tag: data.tag || 'sobek-live-push',
      renotify: true,
      requireInteraction: false,
      vibrate: [200, 100, 200],
      dir: 'rtl',
      lang: 'ar',
      data: { url: data.url || '/streamers/all' },
    })
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const rawUrl = (event.notification.data && event.notification.data.url) || '/streamers/all';
  const safePath = typeof rawUrl === 'string' && rawUrl.startsWith('/') ? rawUrl : '/streamers/all';

  event.waitUntil(
    (async () => {
      // Never dump the user onto a 404 page when tapping a notification.
      let targetUrl = safePath;
      try {
        const probe = await fetch(safePath, { method: 'HEAD', cache: 'no-store' });
        if (!probe.ok) targetUrl = '/streamers/all';
      } catch {
        targetUrl = '/streamers/all';
      }

      const clientList = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
      for (const client of clientList) {
        if ('focus' in client) {
          client.focus();
          if ('navigate' in client) {
            return client.navigate(targetUrl);
          }
          return client;
        }
      }
      if (self.clients.openWindow) {
        return self.clients.openWindow(targetUrl);
      }
    })()
  );
});

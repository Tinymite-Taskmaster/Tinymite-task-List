// TaskTrack service worker: offline cache + background reminders. Bump VERSION when you change files.
importScripts('remind-core.js');
const VERSION = 'tasktrack-v3';
const FILES = ['./', './index.html', './manifest.json', './remind-core.js', './icon-192.png', './icon-512.png',
  './icon-maskable-512.png', './shortcut-new.png', './shortcut-today.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES))); self.skipWaiting(); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k)))));
  self.clients.claim();
});
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return; // never touch Dropbox/OneDrive/font calls
  e.respondWith(fetch(e.request).then(r => { const c = r.clone(); caches.open(VERSION).then(x => x.put(e.request, c)); return r; })
    .catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match('./index.html'))));
});

// Background reminder check: Android runs this now and then while the app is closed (installed app only).
async function checkReminders() {
  const st = await TTRemind.idbGet('state');
  if (!st || !st.on) return;
  const fired = (await TTRemind.idbGet('fired')) || {}, now = Date.now();
  const due = TTRemind.dueReminders(st.tasks, st.me, st.mineOnly, fired, now);
  for (const t of due) { fired[TTRemind.remKey(t)] = now; const n = TTRemind.notice(t, now); await self.registration.showNotification(n.title, n.options); }
  if (due.length) await TTRemind.idbSet('fired', TTRemind.prune(fired, now));
}
self.addEventListener('periodicsync', e => { if (e.tag === 'tt-reminders') e.waitUntil(checkReminders()); });

// Tapping a reminder opens that task.
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const id = e.notification.data && e.notification.data.id;
  e.waitUntil((async () => {
    const all = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    if (all.length) { const c = all[0]; await c.focus(); if (id && id !== 'test') c.postMessage({ openTask: id }); return; }
    await self.clients.openWindow('./index.html' + (id && id !== 'test' ? '?task=' + encodeURIComponent(id) : ''));
  })());
});

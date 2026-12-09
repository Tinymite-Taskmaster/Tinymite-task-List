/* TaskTrack reminder core – shared by the app page and the service worker (sw.js). */
(function (g) {
  'use strict';
  const DEFAULT_TIME = '09:00';          // date-only tasks remind relative to 9:00 AM on the due day
  const CATCH_UP_MS = 36 * 3600e3;       // reminders missed while the phone was asleep still fire up to 36 h late

  function remindAt(t) {
    if (!t || !t.due || t.remind === '' || t.remind == null) return null;
    const [y, m, d] = t.due.split('-').map(Number);
    const [hh, mm] = (t.dueTime || DEFAULT_TIME).split(':').map(Number);
    if (!y || !m || !d) return null;
    return new Date(y, m - 1, d, hh || 0, mm || 0).getTime() - Number(t.remind) * 60000;
  }
  const remKey = t => [t.id, t.due, t.dueTime || '', t.remind].join('|');
  function isMine(t, me, mineOnly) { return !mineOnly || !me || !t.assignee || t.assignee === me; }
  function dueReminders(tasks, me, mineOnly, fired, now) {
    return (tasks || []).filter(t => {
      if (!t || t.deleted || t.done || !isMine(t, me, mineOnly)) return false;
      const at = remindAt(t);
      return at != null && at <= now && at > now - CATCH_UP_MS && !(fired && fired[remKey(t)]);
    });
  }
  function upcoming(tasks, me, mineOnly, now) {   // next reminder time still in the future, or null
    let best = null;
    for (const t of tasks || []) {
      if (!t || t.deleted || t.done || !isMine(t, me, mineOnly)) continue;
      const at = remindAt(t);
      if (at != null && at > now && (best == null || at < best)) best = at;
    }
    return best;
  }
  function fmtTime(hhmm) {
    const [h, m] = hhmm.split(':').map(Number);
    return new Date(2000, 0, 1, h, m).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
  }
  function whenText(t, now) {
    if (!t.due) return '';
    const [y, m, d] = t.due.split('-').map(Number);
    const dt = new Date(y, m - 1, d), today = new Date(new Date(now || Date.now()).toDateString());
    const diff = Math.round((dt - today) / 864e5);
    let s = diff === 0 ? 'Today' : diff === 1 ? 'Tomorrow' : diff === -1 ? 'Yesterday'
      : dt.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: dt.getFullYear() !== today.getFullYear() ? 'numeric' : undefined });
    if (t.dueTime) s += ' ' + fmtTime(t.dueTime);
    return s;
  }
  function notice(t, now) {
    return {
      title: '⏰ ' + t.title,
      options: {
        body: 'Due ' + whenText(t, now) + (t.assignee ? ' · ' + t.assignee : ''),
        tag: 'tt-' + t.id, renotify: true, icon: 'icon-192.png', badge: 'icon-192.png',
        vibrate: [120, 60, 120], data: { id: t.id }
      }
    };
  }
  function prune(fired, now) { for (const k in fired) if (fired[k] < now - 14 * 864e5) delete fired[k]; return fired; }

  /* tiny IndexedDB key/value store (works in both page and service worker) */
  function db() {
    return new Promise((res, rej) => {
      const r = indexedDB.open('tasktrack', 1);
      r.onupgradeneeded = () => r.result.createObjectStore('kv');
      r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
    });
  }
  async function idbGet(k) {
    try { const d = await db(); return await new Promise((res, rej) => { const q = d.transaction('kv').objectStore('kv').get(k); q.onsuccess = () => res(q.result); q.onerror = () => rej(q.error); }); }
    catch (e) { return undefined; }
  }
  async function idbSet(k, v) {
    try { const d = await db(); await new Promise((res, rej) => { const tx = d.transaction('kv', 'readwrite'); tx.objectStore('kv').put(v, k); tx.oncomplete = res; tx.onerror = () => rej(tx.error); }); }
    catch (e) { }
  }

  g.TTRemind = { remindAt, remKey, dueReminders, upcoming, whenText, fmtTime, notice, prune, idbGet, idbSet, DEFAULT_TIME };
})(typeof self !== 'undefined' ? self : globalThis);

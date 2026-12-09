# TaskTrack: setup guide

TaskTrack is a task tracker for Samsung and other Android phones. It's an installable web app (PWA): once installed, it gets its own home-screen icon, opens full-screen without a browser bar, and works offline.

## 1. Put it online (one time, free, about 5 minutes)

The app has to be served over HTTPS so phones can install it. GitHub Pages is the easiest free option:

1. Create a free account at github.com and make a new **public** repository, e.g. `tasktrack`.
2. Choose **Add file → Upload files** and upload everything in this folder: `index.html`, `remind-core.js`, `manifest.json`, `sw.js`, the three `icon-*.png` files and the two `shortcut-*.png` files.
3. Go to **Settings → Pages**, set Source to **Deploy from a branch**, pick `main` / `(root)`, and save.
4. After a minute your app is at `https://YOUR-NAME.github.io/tasktrack/`.

Netlify Drop (app.netlify.com/drop) also works: drag the folder onto the page.

## 2. Install it on the Samsung phone

* **Samsung Internet:** open the address, tap the **⬇ / Install** icon in the address bar (or **Menu ☰ → Add page to → Home screen**).
* **Chrome:** open the address, tap **⋮ → Add to Home screen → Install**.

Do the same on every phone that will share the list.

### Optional: a real .apk file
For a Play-Store-style APK, enter your app's address at **pwabuilder.com** and choose **Android → Generate**. It wraps this same app and gives you a signed `.apk`/`.aab`.

## 3. Using it

* **+** adds a task: name, priority (High/Medium/Low), due date, person, category, notes.
* **Drag to reorder:** press and drag the ⠿ grip on the right of any task to put it where you want. The list switches to **My order** and remembers it, and syncs it to the other phones too. Drag to the top or bottom edge of the screen to scroll a long list while dragging. With a keyboard, focus the grip and use the ↑/↓ arrow keys. New tasks go to the bottom of My order. You can switch to another sort at any time, and **My order** is still there when you come back.
* **Sort** by My order, Priority, Date, Name or User; **↑ Asc / ↓ Desc** flips the order. Ties fall back to priority, then date, then name.
* Filter by **user**, by **category chip**, or with search. **Show done** brings back completed tasks.
* **Categories** tab: add, rename, recolor (12 presets plus a custom color) or delete categories; add or remove users.
* **Due time & reminders:** a task can have an optional time and a **Remind me** choice (at due time, 15 minutes, 1 hour or 1 day before). With no time set, reminders count from 9:00 AM on the due day. Turn them on once under **Settings → Reminders** and allow notifications. Tapping a reminder opens the task.
  * *How reliable?* Android delivers them while TaskTrack is open or in the background, and wakes the app now and then to catch up when it's closed (missed reminders up to 36 hours old still arrive). For an alarm that **always** fires on time, tap **📅 Add to calendar** in the task: it saves a calendar file with the alarm built in, and opening it adds the event to Samsung Calendar or Google Calendar.
  * By default you're only reminded about tasks assigned to you or to nobody; you can switch that off in Settings.
* **Due today:** the **Due today** button shows only tasks due today or overdue.
* **Home-screen shortcuts:** long-press the TaskTrack icon for **New task** and **Due today**. Drag either onto your home screen for one-tap access. (Android doesn't let installed web apps make true home-screen widgets; shortcuts are the closest option.)
* **Completion sound:** a short chime when you tick off a task. **Settings → Sound**: Off, Retro only (default: an 8-bit chime with the Retro theme) or Always (a soft ding in the other themes).
* **Themes:** under **Settings → Theme**, pick Auto (follows the phone), Light, Dark or **Retro**. Retro is an old-school media-player look with beveled panels, a green-on-black task screen, an open-task counter, a scrolling "next up" ticker and level bars showing open tasks per category. Each phone keeps its own theme. (Retro loads a free pixel font from Google Fonts the first time; offline it falls back to a plain monospace font.)
* Overdue tasks show their date in red, and the header counts them.

## 4. Syncing between phones

Every phone keeps its own copy. Sync merges copies item by item: the newest edit to each task wins, deletions carry over, and nothing is duplicated.

### Option A: share link (no account needed)
**Settings → Create share link**, then send it by text or email. When the other person opens it (or pastes it into **Got a link?**), it merges into their list. This sends a snapshot, so send a new link after big changes.

### Option B: Dropbox (automatic)
One-time setup by whoever owns the Dropbox account:
1. Go to **dropbox.com/developers/apps → Create app** → *Scoped access* → **Full Dropbox** → name it.
2. On the **Permissions** tab, tick `files.metadata.read`, `files.content.read`, `files.content.write` and click **Submit**.
3. On the **Settings** tab, under *OAuth 2 → Redirect URIs*, add your app's exact address, e.g. `https://YOUR-NAME.github.io/tasktrack/` (the app's Settings screen shows the exact value to copy). Also tick *Allow public clients (Implicit Grant & PKCE)*.
4. Copy the **App key**.

On each phone: **Settings → Dropbox**, paste the App key, then **Connect Dropbox**.
* **Same Dropbox account on both phones:** done.
* **Two different Dropbox accounts:** after the first sync, share the `TaskTrack` folder from Dropbox with the other person and have them accept it. Both phones then use the path `/TaskTrack/tasks.json`.

While the app is in Dropbox's *development* mode, other Dropbox users must be added under **Settings → Development users**, or you can click **Apply for production**.

### Option C: Microsoft OneDrive (automatic)
1. Go to **portal.azure.com → App registrations → New registration**. Under *Supported account types*, choose **Accounts in any organizational directory and personal Microsoft accounts**.
2. Under *Redirect URI*, choose platform **Single-page application (SPA)** and enter your app's exact address.
3. Under **API permissions**, add Microsoft Graph delegated `Files.ReadWrite` and `offline_access`.
4. Copy the **Application (client) ID**.

On each phone: **Settings → OneDrive**, paste the client ID, then **Connect OneDrive**.
* **Two different Microsoft accounts:** the first person shares the `TaskTrack` folder (with edit rights). The second person opens it in OneDrive and picks **Add shortcut to My files**. The app follows that shortcut automatically.

Once connected, sync runs a moment after every change, when the app is reopened, and every minute while it's open. If two phones save at the same instant, the app detects it, re-merges and retries, so neither edit is lost.

## Backup
**Settings → Export file** saves a `.json` backup, and **Import file** merges one back in.

## Privacy
Tasks stay on the phone and in your own Dropbox or OneDrive. There is no TaskTrack server.

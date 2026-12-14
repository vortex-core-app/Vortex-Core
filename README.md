# Vortex Core

A free, all-in-one productivity workspace. Tasks, focus timers, notes, calendar, habits, savings goals, music, and more in one fast, offline-friendly app. No account, no subscription, no tracking.

> Your data never leaves your device. Everything is stored locally in your browser.

## Features

**Plan**

- **Tasks** with list, Kanban board, and day-plan timeline views
- Priorities, repeating tasks, subtasks with progress bars, and one-click templates
- Natural-language input: `Submit lab tomorrow at 4pm #school !high`
- Trash with 30-day recovery and 5-second undo
- **Calendar** with your own events and task due dates
- **Journal** with morning and evening prompts

**Focus**

- Study + break cycles (Pomodoro 25/5), countdown, stopwatch, and Flowtime
- Automatic long breaks, a sound and notification at each phase end
- Optional webhook that fires when a timer starts
- **Ambient mixer**: layer rain, wind, fire, ocean, and white noise

**Think**

- **Notes** with version history and export to Markdown
- **Flashcards** generated from your notes (`term :: definition`) with spaced repetition
- **Whiteboard** with pen, eraser, and PNG export
- **Links** saver with tags and YouTube thumbnails

**Track**

- **Habits** with streaks and a 12-week heatmap
- **Savings** goals with progress bars
- **Stats**: weekly focus chart and task completion rate

**Media**

- Spotify and YouTube players built in, plus buttons to open the full sites

**Everything else**

- Search across pages, tasks, links, events, and notes
- Onboarding quiz that builds a starter workspace
- Importers for `.md`, `.csv`, `.txt`, and Trello `.json`
- Export your data as `.json` or `.md`
- Custom accent color, light and dark themes, glass mode, high contrast, dyslexia-friendly font

## Install

### Web

The app is plain files, so any static server works.

```
python -m http.server 8000
```

Then open <http://127.0.0.1:8000>. Do not open `index.html` as a `file://` link: the service worker and the embeds need `http`.

### Windows app

The desktop app is a standalone program. It needs no browser and no other install.

```
npm install
npm run dist:win
```

Output in `release/`:

- `Vortex Core Setup 1.2.2.exe` - installer, makes a Start menu and desktop shortcut
- `Vortex Core 1.2.2.exe` - portable, one file, no install

#### Discord status (Windows app only)

While the app is open, Discord can show the page you are on and how many tasks are open. The phone and web versions do not send this.

1. Open <https://discord.com/developers/applications> and click **New Application**.
2. Name it `Vortex Core` and copy its **Application ID**.
3. Paste the ID into `discord-rpc.json`, in the `clientId` field.
4. Start Vortex Core again. The status appears in your Discord profile.

To show a picture, upload an image in **Rich Presence > Art Assets**, then put its name in `largeImageKey`. The status needs the Discord desktop app to be open. Nothing is sent anywhere else, and there is no login.

### Android app

The phone app uses the same files, packed by Capacitor.

```
bash scripts/build-android.sh
```

Output: `android/app/build/outputs/apk/debug/app-debug.apk`. Copy it to the phone and open it. Android will ask you to allow installs from this source.

The script needs JDK 21 and the Android SDK. It uses the copies in `.tools/` when they are there. That APK is a debug build. A Play Store upload needs a signed release build and your own signing key.

### iPhone app

The iPhone app uses the same files too. You cannot build it on Windows. It needs a Mac with Xcode 16 or newer, because Apple ships the build tools only for macOS.

On the Mac:

```
npm install
npx cap sync ios
npx cap open ios
```

Then press Run in Xcode. A free Apple ID works for a phone you own, but the app stops after 7 days. The App Store needs the paid Apple Developer program.

No Mac? A cloud builder that runs macOS can build the same project. Examples: Codemagic or GitHub Actions. You still need an Apple Developer account to sign it.

### Data in the apps

Each version keeps its own data. The browser, the Windows app and the Android app do not share it. To move your data, open **Settings, Export .json** in one, then **Import** in the other.

## Your data

- Stored in your browser's local storage on your device.
- Move your data between browsers or computers with **Settings, Export .json** and **Import**.
- Clearing your browser data deletes it, so export a backup now and then.

## Built with

- Plain HTML, CSS and JavaScript with no frameworks: `index.html`, `style.css` and `app.js`
- Browser local storage for data, the Web Audio API for ambient sound
- Electron for the Windows app, Capacitor for the Android app

## Known limits

- No accounts or cloud sync, so co-working rooms, shared streaks, and calendar sync are not available.
- Spotify plays 30-second previews unless you are logged in to Spotify inside the player, and full playback needs a Spotify account.
- YouTube embeds work best when the app is served over http or https rather than opened as a plain file.

## Roadmap

- Packaged Windows desktop application
- Mobile version
- Encrypted notes vault
- Drag-and-drop home screen layout
- PDF annotator
- Optional free cloud sync
- Vim keybindings

## License

MIT. See `LICENSE`.

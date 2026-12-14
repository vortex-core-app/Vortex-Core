// Vortex Core - desktop entry.
// Loads index.html in its own window. No browser tab, no address bar.
const { app, BrowserWindow, ipcMain, shell, Menu, session } = require('electron');
const fs = require('node:fs');
const path = require('node:path');

const SMOKE = process.argv.includes('--smoke');
const APP_START = Date.now();

app.setName('Vortex Core');

// Discord status. Settings live in discord-rpc.json next to this file.
const DISCORD = (() => {
  try {
    return JSON.parse(fs.readFileSync(path.join(__dirname, 'discord-rpc.json'), 'utf8'));
  } catch {
    return {};
  }
})();

const presence = { client: null, ready: false, data: null, shown: '' };

function startDiscord() {
  const clientId = String(DISCORD.clientId || '').trim();
  if (SMOKE) return;
  if (!/^\d{17,20}$/.test(clientId)) {
    console.log('DISCORD_OFF', clientId ? 'clientId is not a Discord application id' : 'no clientId in discord-rpc.json');
    return;
  }
  let Client;
  try {
    ({ Client } = require('@xhayper/discord-rpc'));
  } catch {
    console.log('DISCORD_OFF', 'module @xhayper/discord-rpc is not installed');
    return;
  }
  const client = new Client({ clientId });
  presence.client = client;
  client.on('ready', () => {
    presence.ready = true;
    console.log('DISCORD_READY');
    if (presence.data) updatePresence(presence.data);
  });
  client.on('disconnected', () => {
    presence.ready = false;
  });
  client.login().catch((e) => {
    presence.ready = false;
    console.log('DISCORD_OFF', 'is the Discord app open?', String(e));
  });
}

function updatePresence(data) {
  presence.data = data;
  console.log('DISCORD_UPDATE', data.page, data.tasks);
  if (!presence.ready || !presence.client?.user) return;
  const tasks = Math.max(0, Math.floor(Number(data.tasks) || 0));
  const activity = {
    details: data.page ? `In ${data.page}` : 'In Vortex Core',
    state: tasks === 1 ? '1 open task' : `${tasks} open tasks`,
    startTimestamp: APP_START,
    instance: false,
  };
  if (DISCORD.largeImageKey) {
    activity.largeImageKey = String(DISCORD.largeImageKey);
    activity.largeImageText = String(DISCORD.largeImageText || 'Vortex Core');
  }
  const key = JSON.stringify(activity);
  if (key === presence.shown) return;
  presence.shown = key;
  presence.client.user.setActivity(activity).catch((e) => console.log('DISCORD_OFF', String(e)));
}

function createWindow() {
  const win = new BrowserWindow({
    width: 1280,
    height: 840,
    minWidth: 380,
    minHeight: 520,
    show: false,
    backgroundColor: '#050505',
    autoHideMenuBar: true,
    icon: path.join(__dirname, 'icon.png'),
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      spellcheck: true,
    },
  });

  win.loadFile(path.join(__dirname, 'index.html'));

  win.once('ready-to-show', () => {
    if (!SMOKE) win.show();
  });

  // Links the app opens in a popup (Spotify, YouTube, saved links) go to the
  // real browser, so sign-in and player windows work.
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https?:/.test(url)) shell.openExternal(url);
    return { action: 'deny' };
  });

  win.webContents.on('will-navigate', (e, url) => {
    if (url.startsWith('file://')) return;
    e.preventDefault();
    if (/^https?:/.test(url)) shell.openExternal(url);
  });

  win.webContents.on('did-fail-load', (_e, code, desc) => {
    console.error('LOAD_FAILED', code, desc);
    if (SMOKE) app.exit(1);
  });

  if (SMOKE) {
    win.webContents.once('did-finish-load', async () => {
      try {
        const title = await win.webContents.executeJavaScript(
          'document.querySelector("#v-home h1")?.textContent || ""'
        );
        const pages = await win.webContents.executeJavaScript('document.querySelectorAll(".v").length');
        console.log('SMOKE_OK', JSON.stringify({ title, pages }));
        app.exit(0);
      } catch (e) {
        console.error('SMOKE_FAIL', String(e));
        app.exit(1);
      }
    });
  }

  return win;
}

app.whenReady().then(() => {
  Menu.setApplicationMenu(null);
  session.defaultSession.setPermissionRequestHandler((_wc, permission, cb) => {
    cb(permission === 'notifications');
  });
  ipcMain.on('vortex:presence', (_e, data) => {
    if (!data || typeof data !== 'object') return;
    updatePresence({ page: String(data.page || '').slice(0, 60), tasks: data.tasks });
  });

  createWindow();
  startDiscord();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

app.on('before-quit', () => {
  if (presence.client) presence.client.destroy().catch(() => {});
});

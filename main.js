// Vortex Core - desktop entry.
// Loads index.html in its own window. No browser tab, no address bar.
const { app, BrowserWindow, shell, Menu, session } = require('electron');
const path = require('node:path');

const SMOKE = process.argv.includes('--smoke');

app.setName('Vortex Core');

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
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

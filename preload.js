// Vortex Core - bridge between the page and the desktop app.
// The page can tell the desktop app what it shows. Nothing else is exposed.
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('vortexDesk', {
  set: (data) => ipcRenderer.send('vortex:presence', data),
});

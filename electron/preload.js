const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("electronAPI", {
  onSyncStatus: (callback) =>
    ipcRenderer.on("sync-status", (_, data) => callback(data)),
  // after sync Api fire 
   markSynced: (filePath) =>
    ipcRenderer.send("mark-synced", filePath),

  removeAllListeners: (channel) =>
    ipcRenderer.removeAllListeners(channel),

  // downlaod synced files when user login in another system
 downloadSyncedFiles: () =>
    ipcRenderer.invoke("download-synced-files"),
   
});

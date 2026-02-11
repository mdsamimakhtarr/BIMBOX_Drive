const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("electron", {
  // Open file dialog
  selectFile: () => ipcRenderer.invoke("select-file"),

  // Save file from React to Electron (disk)
  saveFile: (file) => ipcRenderer.invoke("save-file", file),

  // Listen for sync status updates
  onSyncStatus: (callback) => {
    ipcRenderer.on("sync-status", (_, data) => {
      callback(data);
    });
  },
});



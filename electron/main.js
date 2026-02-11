const { app, BrowserWindow, ipcMain, dialog } = require("electron");
const path = require("path");
const chokidar = require("chokidar");
const fs = require("fs");

const { uploadFile, deleteFile } = require("./cloudinary");

// Sync folder
const SYNC_DIR = path.join(__dirname, "..", "BIMBOX");

let mainWindow;

/* ---------------- CREATE WINDOW ---------------- */
function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1000,
    height: 700,
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  mainWindow.loadURL("http://localhost:5173");

  startSyncWatcher();
}

/* ---------------- FILE SELECT DIALOG ---------------- */
ipcMain.handle("select-file", async () => {
  const result = await dialog.showOpenDialog({
    properties: ["openFile"],
    filters: [
      { name: "Supported Files", extensions: ["txt", "pdf", "docx"] },
    ],
  });

  if (result.canceled) return null;

  const selectedPath = result.filePaths[0];
  const fileName = path.basename(selectedPath);
  const fileBuffer = fs.readFileSync(selectedPath);

  return {
    name: fileName,
    data: fileBuffer,
  };
});

/* ---------------- IPC SAVE FILE ---------------- */
ipcMain.handle("save-file", async (_, file) => {
  try {
    if (!fs.existsSync(SYNC_DIR)) {
      fs.mkdirSync(SYNC_DIR, { recursive: true });
    }

    const filePath = path.join(SYNC_DIR, file.name);

    fs.writeFileSync(filePath, file.data);

    return { success: true };
  } catch (err) {
    console.error("Save error:", err);
    return { success: false, error: err.message };
  }
});

/* ---------------- IPC HELPER ---------------- */
function sendStatus(data) {
  if (mainWindow && mainWindow.webContents) {
    mainWindow.webContents.send("sync-status", data);
  }
}

/* ---------------- WATCHER ---------------- */
function startSyncWatcher() {
  if (!fs.existsSync(SYNC_DIR)) {
    fs.mkdirSync(SYNC_DIR, { recursive: true });
  }

  console.log("Watching:", SYNC_DIR);

  const watcher = chokidar.watch(SYNC_DIR, {
    persistent: true,
    ignoreInitial: false,
    depth: 99,
    ignored: /\.(🔄|✅|❌)$/,
  });

  // 🆕 New File
  watcher.on("add", (filePath) => {
    handleUpload(filePath, "added");
  });

  // 🆕 Modified File
  watcher.on("change", (filePath) => {
    handleUpload(filePath, "changed");
  });

  watcher.on("unlink", handleDelete);
}

/* ---------------- UPLOAD ---------------- */
async function handleUpload(filePath, type = "added") {
  if (!isValidFile(filePath)) return;

  try {
    console.log("Uploading:", filePath);

    // 🆕 If file modified → first show "file-changed"
    if (type === "changed") {
      sendStatus({ file: filePath, status: "file-changed" });

      // Small delay so user can see change state
      await new Promise((resolve) => setTimeout(resolve, 1000));
    }

    setSyncing(filePath);
    sendStatus({ file: filePath, status: "syncing" });

    await uploadFile(filePath);

    setSynced(filePath);
    sendStatus({ file: filePath, status: "success" });

  } catch (err) {
    console.error("Upload error:", err);

    setError(filePath);
    sendStatus({
      file: filePath,
      status: "error",
      message: err.message,
    });
  }
}

/* ---------------- DELETE ---------------- */
async function handleDelete(filePath) {
  if (
    filePath.endsWith(".🔄") ||
    filePath.endsWith(".❌") ||
    filePath.endsWith(".✅")
  ) return;

  try {
    console.log("Deleting:", filePath);

    await deleteFile(filePath);
    clearStatus(filePath);

    sendStatus({ file: filePath, status: "deleted" });

  } catch (err) {
    console.error("Delete error:", err);

    sendStatus({
      file: filePath,
      status: "delete-error",
    });
  }
}

/* ---------------- STATUS FILE HELPERS ---------------- */
function setSyncing(filePath) {
  clearStatus(filePath);
  fs.writeFileSync(filePath + ".🔄", "");
}

function setSynced(filePath) {
  clearStatus(filePath);
  fs.writeFileSync(filePath + ".✅", "");
}

function setError(filePath) {
  clearStatus(filePath);
  fs.writeFileSync(filePath + ".❌", "");
}

function clearStatus(filePath) {
  [".🔄", ".❌", ".✅"].forEach((ext) => {
    const f = filePath + ext;
    if (fs.existsSync(f)) fs.unlinkSync(f);
  });
}

/* ---------------- VALIDATION ---------------- */
function isValidFile(filePath) {
  const ext = path.extname(filePath).toLowerCase();

  if (![".txt", ".pdf", ".docx"].includes(ext)) return false;

  if (
    filePath.endsWith(".🔄") ||
    filePath.endsWith(".❌") ||
    filePath.endsWith(".✅")
  ) return false;

  return true;
}

/* ---------------- APP READY ---------------- */
app.whenReady().then(createWindow);

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    app.quit();
  }
});

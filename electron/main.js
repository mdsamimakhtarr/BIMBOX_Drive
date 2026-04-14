const { app, BrowserWindow } = require("electron");
const path = require("path");
const chokidar = require("chokidar");
const fs = require("fs");
const { ipcMain } = require("electron");
const axios = require("axios");

// Sync folder path
const SYNC_DIR = path.join(__dirname, "..", "BIMBOX");

let mainWindow;
let isAutoDownloading = false;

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


ipcMain.on("mark-synced", (event, filePath) => {
  console.log("Marking Synced:", filePath);
  setSynced(filePath);
});

// code for autodownload when user login in another system and create auto folder 
ipcMain.handle("download-synced-files", async () => {
  try {
    console.log("Download synced files called");

    isAutoDownloading = true;   //  START BLOCKING WATCHER

    const response = await axios.get("http://localhost:5000/api/files");

    const syncedFiles = response.data.filter(
      (file) => file.status === "success"
    );

    if (syncedFiles.length === 0) {
      console.log("No synced files found");
      isAutoDownloading = false;
      return;
    }

    const folderPath = "D:/BIMBOX-Desktop/BIMBOX";

    if (!fs.existsSync(folderPath)) {
      fs.mkdirSync(folderPath, { recursive: true });
      console.log("BIMBOX folder created");
    }

    for (let file of syncedFiles) {
      if (!file.cloudinaryUrl) continue;

      const fileResponse = await axios.get(file.cloudinaryUrl, {
        responseType: "arraybuffer",
      });

      const filePath = path.join(folderPath, file.name);

      fs.writeFileSync(filePath, fileResponse.data);

      console.log("Saved at:", filePath);
    }

    console.log("All synced files downloaded successfully");

    setTimeout(() => {
      isAutoDownloading = false;   // UNBLOCK AFTER DOWNLOAD
      console.log("Auto download completed — watcher enabled");
    }, 1000);

  } catch (err) {
    isAutoDownloading = false;
    console.error("Auto download failed:", err.message);
  }
});

//watcher 
function startSyncWatcher() {
  // Ensure folder exists
  if (!fs.existsSync(SYNC_DIR)) {
    fs.mkdirSync(SYNC_DIR, { recursive: true });
  }

  console.log("Watching folder:", SYNC_DIR);

  const watcher = chokidar.watch(SYNC_DIR, {
    persistent: true,
    ignoreInitial: false,
    usePolling: true,
    depth: 99,
    ignored: /\.(🔄|✅|❌)$/,
  });

  // New file added
 watcher.on("add", (filePath) => {
  if (isAutoDownloading) return;   //  NEW LINE

  if (!isValidFile(filePath)) return;

  console.log("File Added:", filePath);

  setSyncing(filePath);

  sendStatus({
    file: filePath,
    status: "added",
  });
});

// New code  file modify and send status to DB 
watcher.on("change", async (filePath) => {
  if (isAutoDownloading) return;   

  if (!isValidFile(filePath)) return;

  console.log("File Changed:", filePath);

  try {
    const fileName = path.basename(filePath);
    await axios.patch(`http://localhost:5000/api/files/status/${encodeURIComponent(fileName)}`, {
      status: "changed",
    });

    console.log("DB Updated to changed");

  } catch (err) {
    console.error("DB update failed:", err);
  }

  setSyncing(filePath);

  sendStatus({
    file: filePath,
    status: "changed",
  });
});

  // File deleted
  watcher.on("unlink", (filePath) => {
    if (!isValidFile(filePath)) return;

    console.log("File Deleted:", filePath);

    clearStatus(filePath);

    sendStatus({
      file: filePath,
      status: "deleted",
    });
  });
}

/* ---------------- STATUS HELPERS ---------------- */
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
    const statusFile = filePath + ext;
    if (fs.existsSync(statusFile)) {
      fs.unlinkSync(statusFile);
    }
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
  )
    return false;

  return true;
}

/* ---------------- SEND STATUS TO REACT ---------------- */
function sendStatus(data) {
  if (mainWindow && mainWindow.webContents) {
    mainWindow.webContents.send("sync-status", data);
  }
}

// when app ready 
app.whenReady().then(async () => {
  createWindow();
});


app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    app.quit();
  }
});


/* 
guideline for starting

1) PS D:\BIMBOX-Desktop\renderer> npm run dev -------> frontend
2)PS D:\BIMBOX-Desktop\server> npm run dev  ---------> Backend 
  
email:mdsamimakhtar01@gmail.com
pass:1234



*/

// // for run project : PS D:\OneDrivefinal\electron> npm start
// //  Download Visual Studio Build Tools for download build tools 
// // old code 

// const { app, BrowserWindow } = require("electron");
// const path = require("path");
// const chokidar = require("chokidar");

// const { uploadFile, deleteFile } = require("./cloudinary");

// const SYNC_DIR = path.join(__dirname, "..", "sync-folder");

// function createWindow() {
//   const win = new BrowserWindow({
//     width: 800,
//     height: 600,
//   });

//   //  Native addon (already working)
//   const addon = require(path.join(
//     __dirname,
//     "..",
//     "native",
//     "build",
//     "Release",
//     "addon.node"
//   ));
//   console.log("Native addon loaded:", addon);

//   win.loadURL("data:text/html,<h2>OneDrive Sync Running...</h2>");

//   startSyncWatcher();
// }

// function startSyncWatcher() {
//   console.log(" Watching:", SYNC_DIR);

//   const watcher = chokidar.watch(SYNC_DIR, {
//     persistent: true,
//     ignoreInitial: false,
//     depth: 99,
//   });


//   watcher.on("add", async (filePath) => {
//     if (!isValidFile(filePath)) return;

//     try {
//       console.log(" File added:", filePath);
//       await uploadFile(filePath);
//     } catch (err) {
//       console.error(" Add handler error:", err);
//     }
//   });

//   watcher.on("change", async (filePath) => {
//     if (!isValidFile(filePath)) return;

//     try {
//       console.log(" File changed:", filePath);
//       await uploadFile(filePath);
//     } catch (err) {
//       console.error(" Change handler error:", err);
//     }
//   });

//   watcher.on("unlink", async (filePath) => {
//     try {
//       console.log(" File deleted locally:", filePath);
//       await deleteFile(filePath);
//     } catch (err) {
//       console.error(" Delete handler error:", err);
//     }
//   });
// } 

// //  THIS WAS MISSING

// function isValidFile(filePath) {
//   return [".txt", ".pdf", ".docx"].includes(path.extname(filePath));
// }

// app.whenReady().then(createWindow);


// // Write a Windows Shell Extension DLL that is loaded by File Explorer to monitor files/folders.The DLL checks the sync status (syncing, ✅, error) and exposes it to Explorer via shell overlay/icon logic


//=======================================================================//





// const { app, BrowserWindow } = require("electron");
// const path = require("path");
// const chokidar = require("chokidar");
// const fs = require("fs");
// const sync = require("../assets/sync.ico")

// const { uploadFile, deleteFile } = require("./cloudinary");

// const SYNC_DIR = path.join(__dirname, "..", "sync-folder");

// function createWindow() {
//   const win = new BrowserWindow({
//     width: 800,
//     height: 600,
//   });

//   const addon = require(
//     path.join(__dirname, "..", "native", "build", "Release", "addon.node"),
//   );
//   console.log("Native addon loaded:", addon);

//   win.loadURL("data:text/html,<h2>OneDrive Sync Running...</h2>");

//   startSyncWatcher();
// }

// function startSyncWatcher() {
//   console.log(" Watching:", SYNC_DIR);

//   const watcher = chokidar.watch(SYNC_DIR, {
//     persistent: true,
//     ignoreInitial: false,
//     depth: 99,

//     // ✅ VERY IMPORTANT
//     ignored: /\.(syncing|✅|error)$/,
//   });

//   watcher.on("add", handleUpload);
//   watcher.on("change", handleUpload);
//   watcher.on("unlink", handleDelete);
// }

// /* ===================== */
// /*  STATUS HANDLERS      */
// /* ===================== */

// async function handleUpload(filePath) {
//   if (!isValidFile(filePath)) return;

//   try {
//     console.log(" Uploading:", filePath);
//     setSyncing(filePath);

//     await uploadFile(filePath);

//     setSynced(filePath); // 👈 this file MUST stay
//   } catch (err) {
//     console.error(" Upload error:", err);
//     setError(filePath);
//   }
// }

// async function handleDelete(filePath) {
//   if (!isValidFile(filePath)) return;

//   try {
//     console.log(" Deleting:", filePath);
//     clearStatus(filePath);
//     await deleteFile(filePath);
//   } catch (err) {
//     console.error(" Delete error:", err);
//   }
// }

// /* ===================== */
// /*  STATUS FILE LOGIC    */
// /* ===================== */

// function setSyncing(filePath) {
//   clearStatus(filePath);
//   fs.writeFileSync(filePath + ".syncing", "");
// }

// function setSynced(filePath) {
//   clearStatus(filePath);

//   // ✅ DO NOT DELETE THIS LATER
//   fs.writeFileSync(filePath + ".✅", "");
// }

// function setError(filePath) {
//   clearStatus(filePath);
//   fs.writeFileSync(filePath + ".error", "");
// }

// function clearStatus(filePath) {
//   [".syncing", ".error"].forEach((ext) => {
//     const f = filePath + ext;
//     if (fs.existsSync(f)) fs.unlinkSync(f);
//   });

//   // ❌ DO NOT delete .✅ here
// }

// /* ===================== */

// function isValidFile(filePath) {
//   const ext = path.extname(filePath);

//   // allow only real user files
//   if (![".txt", ".pdf", ".docx"].includes(ext)) return false;

//   // ignore status files completely
//   if (
//     filePath.endsWith(".syncing") ||
//     filePath.endsWith(".", sync) ||
//     filePath.endsWith(".error")
//   ) {
//     return false;
//   }

//   return true;
// }

// app.whenReady().then(createWindow);

// ------------------------------------------------------------------ New Code ______________________________________________________________________


// const { app, BrowserWindow } = require("electron");
// const path = require("path");
// const chokidar = require("chokidar");
// const fs = require("fs");

// const { uploadFile, deleteFile } = require("./cloudinary");

// const SYNC_DIR = path.join(__dirname, "..", "sync-folder");

// function createWindow() {
//   const win = new BrowserWindow({
//     width: 800,
//     height: 600,
//   });

//   // Load native addon (for overlay icons in Explorer if implemented)

//   const addon = require(
//     path.join(__dirname, "..", "native", "build", "Release", "addon.node"),
//   );
//   console.log("Native addon loaded:", addon);

//   win.loadURL("data:text/html,<h2>BimBox Sync Running...</h2>");

//   startSyncWatcher();
// }

// function startSyncWatcher() {
//   console.log("Watching:", SYNC_DIR);

//   const watcher = chokidar.watch(SYNC_DIR, {
//     persistent: true,
//     ignoreInitial: false,
//     depth: 99,
//     // Ignore status files completely
//     ignored: /\.(syncing|✅|error)$/,
//   });

//   watcher.on("add", handleUpload);
//   watcher.on("change", handleUpload);
//   watcher.on("unlink", handleDelete);
// }

// /*  STATUS HANDLERS  */
// async function handleUpload(filePath) {
//   if (!isValidFile(filePath)) return;

//   try {
//     console.log("Uploading:", filePath);
//     setSyncing(filePath);

//     await uploadFile(filePath);

//     setSynced(filePath);  // must stay  
//   } catch (err) {
//     console.error("Upload error:", err);
//     setError(filePath);
//   }
// }

// async function handleDelete(filePath) {
//   if (!isValidFile(filePath)) return;

//   try {
//     console.log("Deleting:", filePath);
//     clearStatus(filePath);
//     await deleteFile(filePath);
//   } catch (err) {
//     console.error("Delete error:", err);
//   }
// }
//  /*    STATUS FILE LOGIC   */
// function setSyncing(filePath) {
//   clearStatus(filePath);
//   fs.writeFileSync(filePath + ".syncing", "");
// }

// function setSynced(filePath) {
//   clearStatus(filePath);
//   fs.writeFileSync(filePath + ".✅", "");
// }

// function setError(filePath) {
//   clearStatus(filePath);
//   fs.writeFileSync(filePath + ".error", " ");
// }

// function clearStatus(filePath) {
//   [".syncing", ".error"].forEach((ext) => {
//     const f = filePath + ext;
//     if (fs.existsSync(f)) fs.unlinkSync(f);
//   });

// }

// function isValidFile(filePath) {
//   const ext = path.extname(filePath).toLowerCase();

//   // Only allow real user files
//   if (![".txt", ".pdf", ".docx"].includes(ext)) return false;

//   // Ignore status files completely

//   if (
//     filePath.endsWith(".syncing") ||
//     filePath.endsWith(".error") ||
//     filePath.endsWith(".✅")
//   ) {
//     return false;
//   }

//   return true;
// }


// /*     == == == == == == == == == == ==     */

// app.whenReady().then(createWindow);


// =====================================
// 1st step u need to 
// Unregister DLL
// in cmd run as adminstration
// regsvr32 /u "C:\Users\mdsam\source\repos\SyncOverlay\Release\SyncOverlayIcon.dll"



// 2nd step
// Restart Windows Explorer
// For the icon overlay to take effect:
// taskkill /f /im explorer.exe
// start explorer.exe


 // 3rd  step 
// build the project


// 4th step u need to 
// register DLL
// in cmd run as adminstration

// regsvr32 "C:\Users\mdsam\source\repos\SyncOverlay\Release\SyncOverlayIcon.dll"




// 5th step
// Restart Windows Explorer

// For the icon overlay to take effect:

// taskkill /f /im explorer.exe
// start explorer.exe


// window explorer sycniconlayer path

// Computer\HKEY_LOCAL_MACHINE\SOFTWARE\Microsoft\Windows\CurrentVersion\Explorer\ShellIconOverlayIdentifiers\zzz_DropboxExt05



// Computer\HKEY_LOCAL_MACHINE\SOFTWARE\Microsoft\Windows\CurrentVersion\Explorer\Desktop\NameSpace



// https://learn.microsoft.com/en-us/answers/questions/2777426/icon-overlays-in-windows-10?utm_source=chatgpt.com





// __________________________________________ new code _________________________________________________________


// const { app, BrowserWindow } = require("electron");
// const path = require("path");
// const chokidar = require("chokidar");
// const fs = require("fs");

// const { uploadFile, deleteFile } = require("./cloudinary");

// //  Folder name changed here
// const SYNC_DIR = path.join(__dirname, "..", "BIMBOX");

// function createWindow() {
//   const win = new BrowserWindow({
//     width: 800,
//     height: 600,
//   });

//   //  Load native  addon
//   const addon = require(
//     path.join(__dirname, "..", "native", "build", "Release", "addon.node"),
//   );
//   console.log("Native addon loaded:", addon);

//   //  Optional text update
//   win.loadURL("data:text/html,<h2>BIMBOX Sync Running Now ...</h2>");

//   startSyncWatcher();
// }

// function startSyncWatcher() {
//   console.log("Watching:", SYNC_DIR);

//   const watcher = chokidar.watch(SYNC_DIR, {
//     persistent: true,
//     ignoreInitial: false,
//     depth: 99,
//     ignored: /\.(syncing|✅|error)$/,
//   });

//   watcher.on("add", handleUpload);
//   watcher.on("change", handleUpload);
//   watcher.on("unlink", handleDelete);
// }

// /* STATUS HANDLERS */
// async function handleUpload(filePath) {
//   if (!isValidFile(filePath)) return;

//   try {
//     console.log("Uploading:", filePath);
//     setSyncing(filePath);

//     await uploadFile(filePath);

//     setSynced(filePath); // must stay
//   } catch (err) {
//     console.error("Upload error:", err);
//     setError(filePath);
//   }
// }

// async function handleDelete(filePath) {
//   if (!isValidFile(filePath)) return;

//   try {
//     console.log("Deleting:", filePath);
//     clearStatus(filePath);
//     await deleteFile(filePath);
//   } catch (err) {
//     console.error("Delete error:", err);
//   }
// }

// /* STATUS FILE LOGIC */
// function setSyncing(filePath) {
//   clearStatus(filePath);
//   fs.writeFileSync(filePath + ".syncing", "");
// }

// function setSynced(filePath) {
//   clearStatus(filePath);
//   fs.writeFileSync(filePath + ".✅", "");
// }

// function setError(filePath) {
//   clearStatus(filePath);
//   fs.writeFileSync(filePath + ".error", " ");
// }

// function clearStatus(filePath) {
//   [".syncing", ".error"].forEach((ext) => {
//     const f = filePath + ext;
//     if (fs.existsSync(f)) fs.unlinkSync(f);
//   });
// }

// function isValidFile(filePath) {
//   const ext = path.extname(filePath).toLowerCase();

//   if (![".txt", ".pdf", ".docx"].includes(ext)) return false;

//   if (
//     filePath.endsWith(".syncing") ||
//     filePath.endsWith(".error") ||
//     filePath.endsWith(".✅")
//   ) {
//     return false;
//   }

//   return true;
// }

// app.whenReady().then(createWindow);

// Connect and display sync overlay icons in Windows Explorer to visually represent file states: Syncing, Successfully Synced, and Sync Error.
// https://github.com/larspehrsson/ShellIconOverlayIdentifiers  ----> sync overlay icon get priority for giving  name convection smartly



// _______________________________________________  New code ___________________________________________________

const { app, BrowserWindow } = require("electron");
const path = require("path");
const chokidar = require("chokidar");
const fs = require("fs");

const { uploadFile, deleteFile } = require("./cloudinary");

// Sync folder
const SYNC_DIR = path.join(__dirname, "..", "BIMBOX");

function createWindow() {
  const win = new BrowserWindow({
    width: 800,
    height: 600,
  });

  //  Native addon
  const addon = require(
    path.join(__dirname, "..", "native", "build", "Release", "addon.node")
  );
  console.log("Native addon loaded:", addon);   // Native addon loaded 

  win.loadURL("data:text/html,<h2>BIMBOX Sync Running Now ...</h2>");
  startSyncWatcher();
}

// watcher function when the project will run it watching the folder 

function startSyncWatcher() {
  console.log("Watching:", SYNC_DIR); // it's watching the sync folder

  const watcher = chokidar.watch(SYNC_DIR, {
    persistent: true,
    ignoreInitial: false,
    depth: 99,     // depth 99  is used for nested file syncing  to cloud 
    ignored: /\.(syncing|✅|error)$/,
  });

  watcher.on("add", handleUpload);
  watcher.on("change", handleUpload);
  watcher.on("unlink", handleDelete);
}

// Here we handle the upload function , file will upload in the cloud 
async function handleUpload(filePath) {
  if (!isValidFile(filePath)) return;

  try {
    console.log("Uploading:", filePath);

    setSyncing(filePath);

    await uploadFile(filePath);

    setSynced(filePath);
  } catch (err) {
    console.error("Upload error:", err);
    setError(filePath);
  }
}
// Handle the delete code here 
async function handleDelete(filePath) {
  //  ignore status files   
  if (
    filePath.endsWith(".syncing") ||
    filePath.endsWith(".error") ||
    filePath.endsWith(".✅")
  ) {
    return;
  }
  try {
    console.log("Deleting:", filePath);
    await deleteFile(filePath);
  } catch (err) {
    console.error("Delete error:", err);
  }
}
// Syncing here when file or .txt go to cloud 
function setSyncing(filePath) {
  clearStatus(filePath);
  fs.writeFileSync(filePath + ".syncing", "");
}


function setSynced(filePath) {
  clearStatus(filePath);
  fs.writeFileSync(filePath + ".✅", "");
}

// function for handle error 
function setError(filePath) {
  clearStatus(filePath);
  fs.writeFileSync(filePath + ".error", "");
}
// 
function clearStatus(filePath) {
  [".syncing", ".error", ".✅"].forEach((ext) => {
    const f = filePath + ext;
    if (fs.existsSync(f)) fs.unlinkSync(f);
  });
}

// check the file is Valid file or not if the file is txt || pdf || docx only  those files are allowed 
function isValidFile(filePath) {
  const ext = path.extname(filePath).toLowerCase();

  if (![".txt", ".pdf", ".docx"].includes(ext)) return false;

  if (
    filePath.endsWith(".syncing") ||
    filePath.endsWith(".error") ||
    filePath.endsWith(".✅")
  ) {
    return false;
  }

  return true;
}
 
app.whenReady().then(createWindow);


// https://stackoverflow.com/questions/72200960/in-my-shell-namespace-extension-context-menu-differs-from-the-default-onenew

// The Shell Namespace Extension and Icon Overlay Identifier were implemented successfully, and the build process completed without errors
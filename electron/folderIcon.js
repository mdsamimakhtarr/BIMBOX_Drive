// // folderIcon.js
// const fs = require("fs");
// const path = require("path");

// /**
//  * updateFolderIcon
//  * - Placeholder version for testing without actual .ico files
//  * - Prints folder status using emojis in console
//  *
//  * @param {string} folderPath - Path of the folder
//  * @param {'syncing'|'synced'|'error'} status - Current sync status
//  */
// function updateFolderIcon(folderPath, status) {
//   // Emoji mapping for testing
//   const iconMap = {
//     syncing: "🔄",
//     synced: "✔️",
//     error: "❌",
//   };

//   // Print status for testing
//   console.log(`[FolderIcon] ${folderPath} → ${iconMap[status] || "✔️"}`);

//   // Optional: If you still want to create a desktop.ini for testing,
//   // uncomment below (will not display real icon without .ico files)
//   /*
//   const desktopIniPath = path.join(folderPath, "desktop.ini");
//   const icon = `${status}.ico`; // Placeholder name
//   const content = `[.ShellClassInfo]\nIconResource=${icon},0`;
//   fs.writeFile(desktopIniPath, content, (err) => {
//     if (err)
//       console.error(`Failed to write desktop.ini in ${folderPath}`, err);
//   });
//   */
// }

// module.exports = { updateFolderIcon };

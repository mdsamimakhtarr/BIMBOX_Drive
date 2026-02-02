// const cloudinary = require("cloudinary").v2;
// const path = require("path");

// cloudinary.config({
//   cloud_name: "dcl1j74rg",
//   api_key: "846647949251922",
//   api_secret: "pFikHn29PUgIQpMyRcCnVh6ZTy0",
// });

// const SYNC_ROOT = "BIMBOX";

// function getPublicId(filePath) {
//   // relative path from sync-folder
//   let relativePath = filePath.split(SYNC_ROOT)[1];

//   // windows 
//   relativePath = relativePath.replace(/\\/g, "/");

//   // remove leading slash
//   if (relativePath.startsWith("/")) {
//     relativePath = relativePath.slice(1);
//   }

//   //   dont remove extension
//   return `${SYNC_ROOT}/${relativePath}`;
// }

// // upload file 
// exports.uploadFile = async (filePath) => {
//   const publicId = getPublicId(filePath);

//   console.log("Uploading to Cloudinary: ", publicId);

//   await cloudinary.uploader.upload(filePath, {
//     resource_type: "raw",
//     public_id: publicId,
//     overwrite: true,
//   });

//   console.log(" Uploaded:", publicId);
// };

// // delete 
// exports.deleteFile = async (filePath) => {
//   const publicId = getPublicId(filePath);

//   console.log("Deleting from Cloudinary:", publicId);

//   const result = await cloudinary.uploader.destroy(publicId, {
//     resource_type: "raw",
//   });

//   console.log("Cloudinary delete result:", result);
// };



//  _______________________________________________   New code  ___________________________________________________


const cloudinary = require("cloudinary").v2;
const path = require("path");

cloudinary.config({
  cloud_name: "dcl1j74rg",
  api_key: "846647949251922",
  api_secret: "pFikHn29PUgIQpMyRcCnVh6ZTy0",
});

const SYNC_ROOT = "BIMBOX";

function getPublicId(filePath) {
  let relativePath = filePath.split(SYNC_ROOT)[1];

  // Windows path fix
  relativePath = relativePath.replace(/\\/g, "/");

  if (relativePath.startsWith("/")) {
    relativePath = relativePath.slice(1);
  }

  return `${SYNC_ROOT}/${relativePath}`;
}

/* ================= UPLOAD IN CLOUD  ================= */
exports.uploadFile = async (filePath) => {
  const publicId = getPublicId(filePath);

  console.log("Uploading to Cloudinary:", publicId);

  await cloudinary.uploader.upload(filePath, {
    resource_type: "raw",  // all type of file will be uploaded 
    public_id: publicId,
    overwrite: true,
  });

  console.log("Uploaded:", publicId);
};

/* ================= DELETE  FROM CLOUD =================  */
exports.deleteFile = async (filePath) => {
  const publicId = getPublicId(filePath);

  console.log("Deleting from Cloudinary:", publicId);

  const result = await cloudinary.uploader.destroy(publicId,  {
    resource_type: "raw",
  });

  console.log("Cloudinary delete result:", result);
};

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

// const cloudinary = require("cloudinary").v2;
// const path = require("path");

// cloudinary.config({
//   cloud_name: "dcl1j74rg",
//   api_key: "846647949251922",
//   api_secret: "pFikHn29PUgIQpMyRcCnVh6ZTy0",
// });

// //  Correct Public ID generator
// function getPublicId(filePath) {
//   const fileName = path.basename(filePath, path.extname(filePath));
//   return `BIMBOX/${fileName}`;
// }

// // Upload in cloud
// exports.uploadFile = async (filePath) => {
//   try {
//     const publicId = getPublicId(filePath);

//     console.log("Uploading to Cloudinary:", publicId);

//     const result = await cloudinary.uploader.upload(filePath, {
//       resource_type: "raw",
//       public_id: publicId,
//       overwrite: true,
//     });

//     console.log("Uploaded:", result.secure_url);

//     return result;

//   } catch (error) {
//     console.error("Cloudinary Upload Error:", error);
//     throw error;
//   }
// };


// // exports.deleteFile = async (filePath) => {
// //   const publicId = getPublicId(filePath);

// //   console.log("Deleting from Cloudinary:", publicId);

// //   const result = await cloudinary.uploader.destroy(publicId, {
// //     resource_type: "raw",
// //   });

// //   console.log("Cloudinary delete result:", result);
// // };



// // delete from cloud 
// exports.deleteFile = async (fileName) => {
//   const publicId = `BIMBOX/${fileName.replace(/\.[^/.]+$/, "")}`;

//   console.log("Deleting from Cloudinary:", publicId);

//   return await cloudinary.uploader.destroy(publicId, {
//     resource_type: "raw",
//   });
// };




const cloudinary = require("cloudinary").v2;
const path = require("path");

cloudinary.config({
  cloud_name: "dcl1j74rg",
  api_key: "846647949251922",
  api_secret: "pFikHn29PUgIQpMyRcCnVh6ZTy0",
});

/* ---------------- PUBLIC ID ---------------- */
function getPublicId(filePath) {
  return path.basename(filePath, path.extname(filePath));
}

/* ---------------- UPLOAD ---------------- */
exports.uploadFile = async (filePath) => {
  try {
    const publicId = getPublicId(filePath);

    console.log("Uploading to Cloudinary:", publicId);

    const result = await cloudinary.uploader.upload(filePath, {
      resource_type: "raw",
      folder: "BIMBOX",        
      public_id: publicId,    
      overwrite: true,        
      invalidate: true,         
    });

    console.log("Uploaded:", result.secure_url);

    return result;
  } catch (error) {
    console.error("Cloudinary Upload Error:", error);
    throw error;
  }
};

/* ---------------- DELETE ---------------- */
exports.deleteFile = async (fileName) => {
  const publicId = `BIMBOX/${fileName.replace(/\.[^/.]+$/, "")}`;

  console.log("Deleting from Cloudinary:", publicId);

  return await cloudinary.uploader.destroy(publicId, {
    resource_type: "raw",
    invalidate: true,
  });
};

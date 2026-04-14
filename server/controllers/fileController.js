const File = require("../models/File");
const cloudinary = require("../config/cloudinary");
const path = require("path");
const fs = require("fs");

const STATUS_MARKERS = [
  { suffix: ".\u{1F504}", status: "changed" },
  { suffix: ".\u{274C}", status: "error" },
  { suffix: ".\u{2705}", status: "success" },
];

const detectStatusFromMarkers = (filePath) => {
  if (!filePath) return null;

  for (const marker of STATUS_MARKERS) {
    if (fs.existsSync(`${filePath}${marker.suffix}`)) {
      return marker.status;
    }
  }

  return null;
};

// upload file api
exports.uploadByPath = async (req, res) => {
  try {
    const { filePath } = req.body;

    if (!filePath) {
      return res.status(400).json({
        success: false,
        message: "filePath is required",
      });
    }

    if (!fs.existsSync(filePath)) {
      return res.status(404).json({
        success: false,
        message: "File not found on given path",
      });
    }

    const fileName = path.basename(filePath);

    // Upload to Cloudinary
    const result = await cloudinary.uploader.upload(filePath, {
      resource_type: "auto",
      folder: "BIMBOX",
    });

    // Check existing file
    let existing = await File.findOne({ name: fileName });

    if (existing) {
      existing.version += 1;         // increment file version while updating a new version 
      existing.status = "success";  // show success after syncing
      existing.cloudinaryUrl = result.secure_url;
      await existing.save();
    } else {
      await File.create({
        name: fileName,
        path: filePath,
        version: 1,
        status: "success",
        cloudinaryUrl: result.secure_url,
      });
    }

    res.json({
      success: true,
      url: result.secure_url,
    });

  } catch (error) {
    console.error("Upload error:", error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
// delete file API 

exports.deleteFile = async (req, res) => {
  try {
    const { name } = req.params;

    const file = await File.findOne({ name });

    if (!file) {
      return res.status(404).json({
        success: false,
        message: "File not found",
      });
    }

    //  Local Folder Path
    const folderPath = "D:\\BIMBOX-Desktop\\BIMBOX";
    const localFilePath = path.join(folderPath, name);

    // Delete Status Files First
    const statusExtensions = [".🔄", ".❌", ".✅"];

    statusExtensions.forEach((ext) => {
      const statusFile = localFilePath + ext;
      if (fs.existsSync(statusFile)) {
        fs.unlinkSync(statusFile);
        console.log("Deleted status file:", statusFile);
      }
    });

    // Delete Actual File
    if (fs.existsSync(localFilePath)) {
      fs.unlinkSync(localFilePath);
      console.log("Local file deleted:", localFilePath);
    }

    // Delete from Cloudinary
    await cloudinary.uploader.destroy(`BIMBOX/${name}`);

    // Delete from DB
    await File.deleteOne({ name });

    res.json({
      success: true,
      message: "File deleted successfully",
    });

  } catch (error) {
    console.error("Delete error:", error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

//  get file controllers api 
exports.getFiles = async (req, res) => {
  try {
    const files = await File.find().sort({ updatedAt: -1 });

    const filesWithResolvedStatus = await Promise.all(
      files.map(async (file) => {
        const resolvedStatus = detectStatusFromMarkers(file.path);

        if (resolvedStatus && file.status !== resolvedStatus) {
          file.status = resolvedStatus;
          await file.save();
        }

        return file;
      })
    );

    res.json(filesWithResolvedStatus);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// file uploaded 
exports.uploadFile = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "No file uploaded",
      });
    }

    const result = await cloudinary.uploader.upload(req.file.path, {
      resource_type: "auto",
      folder: "BIMBOX",
    });

    const existing = await File.findOne({ name: req.file.originalname });

    if (existing) {
      existing.version += 1;
      existing.status = "success";
      existing.cloudinaryUrl = result.secure_url;
      await existing.save();
    } else {
      await File.create({
        name: req.file.originalname,    
        // path: req.file.path,
        path: path.join("D:/BIMBOX-Desktop/BIMBOX", req.file.originalname),
        version: 1,
        status: "success",
        cloudinaryUrl: result.secure_url,
      });
    }

    res.json({
      success: true,
      url: result.secure_url,
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
// sync file Api 
exports.syncFile = async (req, res) => {
  try {
    const { name } = req.params;

    const file = await File.findOne({ name });

    if (!file) {
      return res.status(404).json({
        success: false,
        message: "File not found",
      });
    }
    
    const result = await cloudinary.uploader.upload(file.path, {
      resource_type: "auto",
      folder: "BIMBOX",
    });

    file.version += 1;
    file.status = "success";
    file.cloudinaryUrl = result.secure_url;

    await file.save();

    res.json({
      success: true,
      message: "File synced successfully",
    });

  } catch (error) {
    console.error("Sync error:", error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// update file status api
exports.updateFileStatus = async (req, res) => {
  try {
    const { name } = req.params;
    const { status } = req.body;

    if (!status) {
      return res.status(400).json({
        success: false,
        message: "status is required",
      });
    }

    const file = await File.findOne({ name });

    if (!file) {
      return res.status(404).json({
        success: false,
        message: "File not found",
      });
    }

    file.status = status;
    await file.save();

    res.json({
      success: true,
      message: "File status updated",
      file,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

/* Api for testing
http://localhost:5000/api/files  // Get 

http://localhost:5000/api/files/upload-path  // psot 

 http://localhost:5000/api/files/hello.txt   // Delete 





*/






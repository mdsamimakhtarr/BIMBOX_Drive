const express = require("express");
const router = express.Router();

const upload = require("../middleware/upload"); 

const {
  uploadFile,
  deleteFile,
  getFiles,
  syncFile ,
  updateFileStatus,
} = require("../controllers/fileController");

router.get("/", getFiles);
router.post("/upload", upload.single("file"), uploadFile);
// sync file 
router.post("/sync/:name", syncFile);
router.patch("/status/:name", updateFileStatus);
router.delete("/:name", deleteFile);

module.exports = router;

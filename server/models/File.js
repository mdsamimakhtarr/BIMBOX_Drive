const mongoose = require("mongoose");

const fileSchema = new mongoose.Schema(
  {
    name: String,
    path: String,
    version: {
      type: Number,
      default: 1,
    },
    status: String,
    cloudinaryUrl: String,
  },
  { timestamps: true }
);

module.exports = mongoose.model("File", fileSchema);

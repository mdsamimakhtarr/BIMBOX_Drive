// const mongoose = require("mongoose");

// const fileSchema = new mongoose.Schema(
//   {
//     name: { type: String, required: true },
//     version: { type: Number, default: 1 },
//     status: { type: String, default: "syncing" },
//     cloudinaryUrl: { type: String },
//   },
//   { timestamps: true }
// );

// module.exports = mongoose.model("File", fileSchema);


const mongoose = require("mongoose");

const fileSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    path: { type: String, required: true },  
    version: { type: Number, default: 1 },
    status: { type: String, default: "syncing" },
    cloudinaryUrl: { type: String },
  },
  { timestamps: true }
);

module.exports = mongoose.model("File", fileSchema);

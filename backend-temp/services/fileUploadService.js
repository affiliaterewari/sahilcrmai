const multer = require("multer");
const path = require("path");
const fs = require("fs");

const storageDir = path.join(__dirname, "..", "storage", "profile");

if (!fs.existsSync(storageDir)) {
  fs.mkdirSync(storageDir, { recursive: true });
}

const profileStorage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, storageDir);
  },
  filename: function (req, file, cb) {
    const ext = path.extname(file.originalname || "");
    const base = (req.user?.id ? `user_${req.user.id}` : "profile") + "_" + Date.now();
    cb(null, base + ext);
  },
});

const profileUpload = multer({ storage: profileStorage });

module.exports = {
  profileUpload,
};


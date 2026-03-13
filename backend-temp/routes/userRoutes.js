const express = require("express");
const router = express.Router();

const userController = require("../controllers/userController");
const authMiddleware = require("../middleware/authMiddleware");
const { profileUpload } = require("../services/fileUploadService");

router.post(
  "/upload-photo",
  authMiddleware,
  profileUpload.single("file"),
  userController.uploadPhoto
);

router.get("/preferences", authMiddleware, userController.getPreferences);
router.post("/preferences", authMiddleware, userController.savePreferences);

module.exports = router;


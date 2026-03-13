const express = require("express");
const router = express.Router();
const userProfileController = require("../controllers/userProfileController");
const authMiddleware = require("../middleware/authMiddleware");

router.get("/profile", authMiddleware, userProfileController.getProfile);
router.put("/profile", authMiddleware, userProfileController.updateProfile);
router.put("/password", authMiddleware, userProfileController.updatePassword);
router.put("/booking-username", authMiddleware, userProfileController.updateBookingUsername);

module.exports = router;

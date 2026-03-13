const express = require("express");
const router = express.Router();
const aiSettingsController = require("../controllers/aiSettingsController");
const authMiddleware = require("../middleware/authMiddleware");

router.post("/save", authMiddleware, aiSettingsController.saveAISettings);
router.get("/", authMiddleware, aiSettingsController.getAISettings);

module.exports = router;

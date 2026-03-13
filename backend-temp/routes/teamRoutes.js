const express = require("express");
const router = express.Router();
const teamController = require("../controllers/teamController");
const authMiddleware = require("../middleware/authMiddleware");

router.post("/invite", authMiddleware, teamController.inviteMember);
router.get("/members", authMiddleware, teamController.getMembers);

module.exports = router;

const express = require("express");
const router = express.Router();
const leadNotesController = require("../controllers/leadNotesController");
const authMiddleware = require("../middleware/authMiddleware");

router.get("/:leadId/notes", authMiddleware, leadNotesController.getNotes);
router.post("/:leadId/notes", authMiddleware, leadNotesController.addNote);

module.exports = router;

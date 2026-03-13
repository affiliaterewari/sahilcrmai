const express = require("express");
const path = require("path");
const router = express.Router();
const supportController = require("../controllers/supportController");
const authMiddleware = require("../middleware/authMiddleware");
const { uploadSupportImage } = require("../middleware/uploadMiddleware");

router.post("/upload", authMiddleware, (req, res) => {
  uploadSupportImage(req, res, (err) => {
    if (err) return res.status(400).json({ message: err.message || "Upload failed" });
    if (!req.file) return res.status(400).json({ message: "No file uploaded" });
    res.json({ url: `/uploads/${req.file.filename}` });
  });
});

router.post("/tickets", authMiddleware, supportController.createTicket);
router.get("/tickets", authMiddleware, supportController.getTickets);
router.get("/tickets/:id/messages", authMiddleware, supportController.getTicketMessages);

module.exports = router;

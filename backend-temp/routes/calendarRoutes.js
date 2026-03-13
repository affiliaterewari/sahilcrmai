const express = require("express");
const router = express.Router();
const calendarController = require("../controllers/calendarController");
const authMiddleware = require("../middleware/authMiddleware");

router.post("/events", authMiddleware, calendarController.createEvent);
router.get("/events", authMiddleware, calendarController.getEvents);

module.exports = router;

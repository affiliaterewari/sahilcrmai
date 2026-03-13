const express = require("express");
const router = express.Router();

const adminController = require("../controllers/adminController");

router.post("/login", adminController.adminLogin);

router.get("/dashboard", adminController.adminAuth, adminController.getDashboard);
router.get("/users", adminController.adminAuth, adminController.listUsers);
router.get("/logs", adminController.adminAuth, adminController.listLogs);

module.exports = router;


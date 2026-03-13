const express = require("express");

const router = express.Router();

const templateController = require("../controllers/templateController");
const authMiddleware = require("../middleware/authMiddleware");

router.post("/", authMiddleware, templateController.createTemplate);

router.get("/", authMiddleware, templateController.getTemplates);

router.delete("/:id", authMiddleware, templateController.deleteTemplate);

router.put("/:id", authMiddleware, templateController.updateTemplate);

module.exports = router;
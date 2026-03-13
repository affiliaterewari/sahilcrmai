const express = require("express")
const router = express.Router()
const integrationController = require("../controllers/integrationController")
const authMiddleware = require("../middleware/authMiddleware")

router.get("/", authMiddleware, integrationController.getIntegrations)
router.post("/", authMiddleware, integrationController.saveIntegration)
router.delete("/:platform", authMiddleware, integrationController.deleteIntegration)

module.exports = router

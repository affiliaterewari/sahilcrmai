const express = require("express")
const router = express.Router()
const webhookController = require("../controllers/webhookController")

router.get("/meta", webhookController.handleVerify)
router.post("/meta", webhookController.handleWebhook)

module.exports = router

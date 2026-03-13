const express = require("express")
const router = express.Router()

const servicesController = require("../controllers/servicesController")
const authMiddleware = require("../middleware/authMiddleware")

router.post("/", authMiddleware, servicesController.createService)
router.get("/", authMiddleware, servicesController.getServices)
router.get("/:id", authMiddleware, servicesController.getServiceById)

module.exports = router


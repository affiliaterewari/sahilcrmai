const express = require("express")
const router = express.Router()

const travelPackagesController = require("../controllers/travelPackagesController")
const authMiddleware = require("../middleware/authMiddleware")

router.post("/", authMiddleware, travelPackagesController.createTravelPackage)
router.get("/", authMiddleware, travelPackagesController.getTravelPackages)
router.get("/:id", authMiddleware, travelPackagesController.getTravelPackageById)

module.exports = router


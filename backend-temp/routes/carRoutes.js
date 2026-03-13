const express = require("express")
const router = express.Router()

const carsController = require("../controllers/carsController")
const authMiddleware = require("../middleware/authMiddleware")

router.post("/", authMiddleware, carsController.createCar)
router.get("/", authMiddleware, carsController.getCars)
router.get("/:id", authMiddleware, carsController.getCarById)

module.exports = router


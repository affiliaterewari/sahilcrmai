const express = require("express")
const router = express.Router()

const { signup, login } = require("../controllers/authController")

// TEST ROUTE (open in browser)
router.get("/signup", (req, res) => {
  res.send("Signup route working")
})

// SIGNUP API
router.post("/signup", signup)

// LOGIN API
router.post("/login", login)

module.exports = router
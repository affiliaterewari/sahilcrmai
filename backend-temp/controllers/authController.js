const db = require("../database/db")
const bcrypt = require("bcryptjs")
const generateToken = require("../utils/generateToken")
const { log } = require("../utils/logger")

const BUSINESS_TYPES = [
 "real_estate",
 "car_dealership",
 "travel_agency",
 "hospital_clinic",
 "institute",
 "restaurant",
 "service_business",
 "ecommerce",
 "gym",
 "other",
]

// SIGNUP
exports.signup = async (req,res)=>{

 const {name,email,password,confirm_password,business_name,business_type} = req.body

 if(!name || !email || !password || !confirm_password || !business_name || !business_type){
  return res.status(400).json({message:"Missing required fields"})
 }

 if(password !== confirm_password){
  return res.status(400).json({message:"Passwords do not match"})
 }

 if(!BUSINESS_TYPES.includes(business_type)){
  return res.status(400).json({message:"Invalid business type"})
 }

 // #region agent log
 typeof fetch === "function" &&
  fetch("http://127.0.0.1:7283/ingest/78b28eb2-b772-4a57-995c-49c853c7988c", {
   method: "POST",
   headers: { "Content-Type": "application/json", "X-Debug-Session-Id": "1b09b9" },
   body: JSON.stringify({
    sessionId: "1b09b9",
    runId: "pre-fix",
    hypothesisId: "H3",
    location: "Backend/controllers/authController.js",
    message: "signup attempt",
    data: { hasEmail: Boolean(email), hasPassword: Boolean(password), businessType: business_type },
    timestamp: Date.now(),
   }),
  }).catch(() => {})
 // #endregion

 const hashedPassword = await bcrypt.hash(password,10)

 const query = `
 INSERT INTO users (name,email,password,business_name,business_type)
 VALUES (?,?,?,?,?)
 `

 db.run(query,[name,email,hashedPassword,business_name,business_type],function(err){

  if(err){
   // #region agent log
   typeof fetch === "function" &&
    fetch("http://127.0.0.1:7283/ingest/78b28eb2-b772-4a57-995c-49c853c7988c", {
     method: "POST",
     headers: { "Content-Type": "application/json", "X-Debug-Session-Id": "1b09b9" },
     body: JSON.stringify({
      sessionId: "1b09b9",
      runId: "pre-fix",
      hypothesisId: "H4",
      location: "Backend/controllers/authController.js",
      message: "signup db error",
      data: { code: err && err.code, message: err && err.message },
      timestamp: Date.now(),
     }),
    }).catch(() => {})
   // #endregion

   if (err.code === "SQLITE_CONSTRAINT" && /users\.email/i.test(err.message || "")) {
    return res.status(409).json({ message: "Email already exists" })
   }
   return res.status(500).json({ message: "Database error" })
  }

  const token = generateToken(this.lastID)

  const isProd = process.env.NODE_ENV === "production"
  res
   .cookie("token", token, {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? "strict" : "lax",
    maxAge: 30 * 24 * 60 * 60 * 1000,
   })
   .json({
    id: this.lastID,
    name,
    email,
    business_name,
    business_type,
    token,
   })

 })

}


// LOGIN
exports.login = (req,res)=>{

 const {email,password} = req.body

 if(!email || !password){
  return res.status(400).json({message:"Missing required fields"})
 }

 db.get("SELECT * FROM users WHERE email=?",[email],async(err,user)=>{

  if(err){
   // #region agent log
   typeof fetch === "function" &&
    fetch("http://127.0.0.1:7283/ingest/78b28eb2-b772-4a57-995c-49c853c7988c", {
     method: "POST",
     headers: { "Content-Type": "application/json", "X-Debug-Session-Id": "1b09b9" },
     body: JSON.stringify({
      sessionId: "1b09b9",
      runId: "pre-fix",
      hypothesisId: "H5",
      location: "Backend/controllers/authController.js",
      message: "login db error",
      data: { code: err && err.code, message: err && err.message },
      timestamp: Date.now(),
     }),
    }).catch(() => {})
   // #endregion
   return res.status(500).json({ message: "Database error" })
  }

  if(!user){
   log("login", { endpoint: "POST /api/auth/login", response_status: 401, error_message: "Invalid credentials", request_data: { email } })
   return res.status(401).json({message:"Invalid credentials"})
  }

  const match = await bcrypt.compare(password,user.password)

  if(!match){
   log("login", { user_id: user.id, endpoint: "POST /api/auth/login", response_status: 401, error_message: "Invalid password", request_data: { email } })
   return res.status(401).json({message:"Invalid credentials"})
  }

  log("login", { user_id: user.id, endpoint: "POST /api/auth/login", response_status: 200, request_data: { email } })

  const token = generateToken(user.id)
  const isProd = process.env.NODE_ENV === "production"

  res
   .cookie("token", token, {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? "strict" : "lax",
    maxAge: 30 * 24 * 60 * 60 * 1000,
   })
   .json({
    id: user.id,
    name: user.name,
    email: user.email,
    business_name: user.business_name,
    business_type: user.business_type,
    avatar: user.avatar,
    booking_username: user.booking_username,
    token,
   })

 })

}
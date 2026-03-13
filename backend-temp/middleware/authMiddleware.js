const jwt = require("jsonwebtoken")

module.exports = (req, res, next) => {
 const authHeader = req.headers.authorization
 const bearerToken = authHeader && authHeader.startsWith("Bearer ") ? authHeader.split(" ")[1] : null
 const cookieToken = req.cookies && req.cookies.token
 const token = bearerToken || cookieToken

 if (!token) {
  return res.status(401).json({ message: "No token provided" })
 }

 try {
  const secret = process.env.JWT_SECRET || "supersecret"
  const decoded = jwt.verify(token, secret)

  req.user = { id: decoded.id }

  // #region agent log
  typeof fetch === "function" &&
   fetch("http://127.0.0.1:7283/ingest/78b28eb2-b772-4a57-995c-49c853c7988c", {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-Debug-Session-Id": "1b09b9" },
    body: JSON.stringify({
     sessionId: "1b09b9",
     runId: "pre-fix",
     hypothesisId: "H2",
     location: "Backend/middleware/authMiddleware.js",
     message: "auth ok",
     data: { hasAuthHeader: Boolean(authHeader), hasCookie: Boolean(cookieToken), userId: decoded && decoded.id },
     timestamp: Date.now(),
    }),
   }).catch(() => {})
  // #endregion

  next()
 } catch (error) {
  // #region agent log
  typeof fetch === "function" &&
   fetch("http://127.0.0.1:7283/ingest/78b28eb2-b772-4a57-995c-49c853c7988c", {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-Debug-Session-Id": "1b09b9" },
    body: JSON.stringify({
     sessionId: "1b09b9",
     runId: "pre-fix",
     hypothesisId: "H1",
     location: "Backend/middleware/authMiddleware.js",
     message: "auth verify failed",
     data: { name: error && error.name, message: error && error.message },
     timestamp: Date.now(),
    }),
   }).catch(() => {})
  // #endregion

  return res.status(401).json({ message: "Invalid token" })
 }
}
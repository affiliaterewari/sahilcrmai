const db = require("../database/db");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

const ADMIN_JWT_SECRET = process.env.ADMIN_JWT_SECRET || process.env.JWT_SECRET || "change_this_admin_secret";

exports.adminLogin = (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) {
    return res.status(400).json({ message: "Email and password are required" });
  }

  db.get("SELECT * FROM admins WHERE email = ?", [email], (err, admin) => {
    if (err) {
      return res.status(500).json({ message: "Database error" });
    }
    if (!admin) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    bcrypt.compare(password, admin.password_hash, (cmpErr, match) => {
      if (cmpErr || !match) {
        return res.status(401).json({ message: "Invalid credentials" });
      }
      const token = jwt.sign({ id: admin.id, email: admin.email }, ADMIN_JWT_SECRET, {
        expiresIn: "12h",
      });
      return res.json({ admin_token: token });
    });
  });
};

exports.adminAuth = (req, res, next) => {
  const auth = req.headers.authorization || "";
  const parts = auth.split(" ");
  if (parts.length !== 2 || parts[0] !== "Bearer") {
    return res.status(401).json({ message: "Admin token required" });
  }
  const token = parts[1];
  try {
    const decoded = jwt.verify(token, ADMIN_JWT_SECRET);
    req.admin = decoded;
    next();
  } catch (e) {
    return res.status(401).json({ message: "Invalid admin token" });
  }
};

exports.getDashboard = (req, res) => {
  const stats = {};

  db.get("SELECT COUNT(*) as total_users FROM users", [], (err, row) => {
    if (err) return res.status(500).json({ message: "Database error" });
    stats.total_users = row.total_users || 0;

    db.get("SELECT COUNT(*) as total_leads FROM leads", [], (err2, row2) => {
      if (err2) return res.status(500).json({ message: "Database error" });
      stats.total_leads = row2.total_leads || 0;

      db.get("SELECT COUNT(*) as total_campaigns FROM campaigns", [], (err3, row3) => {
        if (err3) return res.status(500).json({ message: "Database error" });
        stats.total_campaigns = row3.total_campaigns || 0;

        db.get(
          "SELECT COUNT(*) as messages_sent FROM campaign_messages WHERE status = 'sent'",
          [],
          (err4, row4) => {
            if (err4) return res.status(500).json({ message: "Database error" });
            stats.messages_sent = row4.messages_sent || 0;
            return res.json(stats);
          }
        );
      });
    });
  });
};

exports.listUsers = (req, res) => {
  db.all(
    "SELECT id, name, email, created_at FROM users ORDER BY created_at DESC",
    [],
    (err, rows) => {
      if (err) return res.status(500).json({ message: "Database error" });
      return res.json(rows || []);
    }
  );
};

exports.listLogs = (req, res) => {
  db.all("SELECT * FROM logs ORDER BY created_at DESC LIMIT 100", [], (err, rows) => {
    if (err) return res.status(500).json({ message: "Database error" });
    return res.json(rows || []);
  });
};


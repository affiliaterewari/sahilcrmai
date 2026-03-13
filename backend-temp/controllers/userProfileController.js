const db = require("../database/db");
const bcrypt = require("bcryptjs");

exports.getProfile = (req, res) => {
  const userId = req.user.id;
  db.get("SELECT id, name, email, business_name, avatar, booking_username FROM users WHERE id = ?", [userId], (err, row) => {
    if (err) return res.status(500).json({ message: "Database error" });
    if (!row) return res.status(404).json({ message: "User not found" });
    res.json({
      id: row.id,
      name: row.name,
      email: row.email,
      business_name: row.business_name,
      avatar: row.avatar,
      booking_username: row.booking_username,
    });
  });
};

exports.updateProfile = (req, res) => {
  const userId = req.user.id;
  const { name, email, company_name, avatar } = req.body || {};
  if (!name?.trim()) return res.status(400).json({ message: "Name is required" });
  const updates = ["name = ?", "business_name = ?", "avatar = ?"];
  const params = [name.trim(), company_name || null, avatar || null];
  if (email?.trim()) {
    updates.push("email = ?");
    params.push(email.trim());
  }
  params.push(userId);
  db.run(
    `UPDATE users SET ${updates.join(", ")} WHERE id = ?`,
    params,
    function (err) {
      if (err) return res.status(500).json({ message: "Database error", error: err.message });
      if (this.changes === 0) return res.status(404).json({ message: "User not found" });
      res.json({ message: "Profile updated" });
    }
  );
};

exports.updatePassword = (req, res) => {
  const userId = req.user.id;
  const { current_password, new_password } = req.body || {};
  if (!current_password || !new_password) {
    return res.status(400).json({ message: "Current password and new password are required" });
  }
  if (new_password.length < 6) {
    return res.status(400).json({ message: "New password must be at least 6 characters" });
  }
  db.get("SELECT password FROM users WHERE id = ?", [userId], async (err, row) => {
    if (err) return res.status(500).json({ message: "Database error" });
    if (!row) return res.status(404).json({ message: "User not found" });
    const match = await bcrypt.compare(current_password, row.password);
    if (!match) return res.status(401).json({ message: "Current password is incorrect" });
    const hash = await bcrypt.hash(new_password, 10);
    db.run("UPDATE users SET password = ? WHERE id = ?", [hash, userId], function (e) {
      if (e) return res.status(500).json({ message: "Database error" });
      res.json({ message: "Password updated" });
    });
  });
};

exports.updateBookingUsername = (req, res) => {
  const userId = req.user.id;
  const { booking_username } = req.body || {};
  const cleaned = (booking_username || "").toLowerCase().replace(/[^a-z0-9-]/g, "-").replace(/-+/g, "-").replace(/^-|-$/g, "");
  if (!cleaned) return res.status(400).json({ message: "Valid booking username is required" });
  db.run("UPDATE users SET booking_username = ? WHERE id = ?", [cleaned, userId], function (err) {
    if (err) return res.status(500).json({ message: "Database error" });
    res.json({ message: "Booking username updated", booking_username: cleaned });
  });
};

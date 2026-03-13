const db = require("../database/db");

exports.createBooking = (req, res) => {
  const { username } = req.params;
  const { name, phone, date, time, details } = req.body || {};
  if (!name?.trim() || !phone?.trim() || !date || !time) {
    return res.status(400).json({ message: "Name, phone, date, and time are required" });
  }
  db.get("SELECT id FROM users WHERE booking_username = ?", [username], (err, user) => {
    if (err) return res.status(500).json({ message: "Database error" });
    if (!user) return res.status(404).json({ message: "Booking page not found" });
    db.run(
      `INSERT INTO calendar_events (user_id, booking_username, title, date, time, client, phone, location, type, description, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, 'TBD', 'visit', ?, 'scheduled')`,
      [user.id, username, `Site Visit - ${name}`, date, time, name, phone, details || ""],
      function (e) {
        if (e) return res.status(500).json({ message: "Database error" });
        res.status(201).json({ message: "Booking confirmed", id: this.lastID });
      }
    );
  });
};

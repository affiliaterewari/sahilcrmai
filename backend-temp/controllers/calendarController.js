const db = require("../database/db");

exports.createEvent = (req, res) => {
  const userId = req.user.id;
  const { title, date, time, client, phone, location, type, description, lead_name, property_name, booking_username } = req.body || {};
  if (!date || !time || !type) {
    return res.status(400).json({ message: "Date, time, and type are required" });
  }
  db.run(
    `INSERT INTO calendar_events (user_id, booking_username, title, date, time, client, phone, location, type, description, lead_name, property_name, status)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'scheduled')`,
    [
      userId,
      booking_username || null,
      title || "",
      date,
      time,
      client || null,
      phone || null,
      location || null,
      type,
      description || null,
      lead_name || null,
      property_name || null,
    ],
    function (err) {
      if (err) return res.status(500).json({ message: "Database error", error: err.message });
      res.status(201).json({ message: "Event scheduled", id: this.lastID });
    }
  );
};

exports.getEvents = (req, res) => {
  const userId = req.user.id;
  db.all("SELECT * FROM calendar_events WHERE user_id = ? ORDER BY date, time", [userId], (err, rows) => {
    if (err) return res.status(500).json({ message: "Database error" });
    res.json(rows);
  });
};

const db = require("../database/db");

const ensureLeadAccess = (leadId, userId, cb) => {
  db.get(
    "SELECT id FROM leads WHERE id = ? AND (user_id = ? OR assigned_agent = ?)",
    [leadId, userId, userId],
    (err, row) => {
      if (err) return cb(err);
      cb(null, row);
    }
  );
};

exports.getNotes = (req, res) => {
  const userId = req.user.id;
  const { leadId } = req.params;
  ensureLeadAccess(leadId, userId, (err, row) => {
    if (err) return res.status(500).json({ message: "Database error" });
    if (!row) return res.status(404).json({ message: "Lead not found" });
    db.all("SELECT * FROM lead_notes WHERE lead_id = ? ORDER BY created_at DESC", [leadId], (e, rows) => {
      if (e) return res.status(500).json({ message: "Database error" });
      return res.json(rows.map((r) => ({ id: r.id, text: r.text, author: r.author || "You", time: r.created_at })));
    });
  });
};

exports.addNote = (req, res) => {
  const userId = req.user.id;
  const { leadId } = req.params;
  const { text } = req.body || {};
  if (!text || !text.trim()) return res.status(400).json({ message: "Text is required" });
  ensureLeadAccess(leadId, userId, (err, row) => {
    if (err) return res.status(500).json({ message: "Database error" });
    if (!row) return res.status(404).json({ message: "Lead not found" });
    db.run(
      "INSERT INTO lead_notes (lead_id, user_id, text, author) VALUES (?, ?, ?, ?)",
      [leadId, userId, text.trim(), "You"],
      function (e) {
        if (e) return res.status(500).json({ message: "Database error" });
        res.status(201).json({ id: this.lastID, text: text.trim(), author: "You", time: new Date().toISOString() });
      }
    );
  });
};

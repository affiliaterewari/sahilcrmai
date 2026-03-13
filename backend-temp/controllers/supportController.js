const db = require("../database/db");

exports.createTicket = (req, res) => {
  const userId = req.user.id;
  const { category, subject, message, image_url } = req.body || {};
  if (!subject?.trim() || !message?.trim()) {
    return res.status(400).json({ message: "Subject and message are required" });
  }
  const imagePath = (image_url && (image_url.startsWith("/uploads/") || image_url.startsWith("uploads/"))) ? (image_url.startsWith("/") ? image_url : `/${image_url}`) : null;
  db.run(
    "INSERT INTO support_tickets (user_id, category, subject, message, image_url, status) VALUES (?, ?, ?, ?, ?, 'open')",
    [userId, category || "General Question", subject.trim(), message.trim(), imagePath],
    function (err) {
      if (err) return res.status(500).json({ message: "Database error", error: err.message });
      res.status(201).json({ message: "Ticket created", id: this.lastID, image_url: imagePath });
    }
  );
};

exports.getTickets = (req, res) => {
  const userId = req.user.id;
  db.all("SELECT * FROM support_tickets WHERE user_id = ? ORDER BY created_at DESC", [userId], (err, rows) => {
    if (err) return res.status(500).json({ message: "Database error" });
    res.json(rows);
  });
};

exports.getTicketMessages = (req, res) => {
  const userId = req.user.id;
  const ticketId = req.params.id;

  db.get(
    "SELECT id, user_id FROM support_tickets WHERE id = ?",
    [ticketId],
    (err, ticket) => {
      if (err) {
        return res.status(500).json({ message: "Database error" });
      }
      if (!ticket || ticket.user_id !== userId) {
        return res.status(404).json({ message: "Ticket not found" });
      }

      db.get(
        "SELECT timezone FROM users WHERE id = ?",
        [userId],
        (tzErr, user) => {
          const timezone = user?.timezone || "UTC";
          db.all(
            "SELECT * FROM support_messages WHERE ticket_id = ? ORDER BY created_at ASC",
            [ticketId],
            (msgErr, rows) => {
              if (msgErr) {
                return res.status(500).json({ message: "Database error" });
              }
              const messages = rows.map((row) => {
                const utc = row.created_at;
                let created_at_local = utc;
                try {
                  const d = new Date(utc + "Z");
                  created_at_local = d.toLocaleString("en-US", { timeZone: timezone });
                } catch {
                  created_at_local = utc;
                }
                return {
                  ...row,
                  created_at_local,
                };
              });
              return res.json(messages);
            }
          );
        }
      );
    }
  );
};

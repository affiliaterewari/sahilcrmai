const db = require("../database/db");

exports.inviteMember = (req, res) => {
  const userId = req.user.id;
  const { name, email, role, department, inbox_access } = req.body || {};
  if (!name?.trim() || !email?.trim()) {
    return res.status(400).json({ message: "Name and email are required" });
  }
  db.run(
    "INSERT INTO team_members (user_id, name, email, role, department, inbox_access, status) VALUES (?, ?, ?, ?, ?, ?, 'invited')",
    [userId, name.trim(), email.trim(), role || "Agent", department || "Sales", inbox_access || "All Conversations"],
    function (err) {
      if (err) return res.status(500).json({ message: "Database error", error: err.message });
      res.status(201).json({ message: "Invitation sent", id: this.lastID });
    }
  );
};

exports.getMembers = (req, res) => {
  const userId = req.user.id;
  db.all("SELECT * FROM team_members WHERE user_id = ? ORDER BY created_at DESC", [userId], (err, rows) => {
    if (err) return res.status(500).json({ message: "Database error" });
    res.json(rows.map((r) => ({
      id: r.id,
      name: r.name,
      email: r.email,
      role: r.role,
      department: r.department,
      inboxAccess: r.inbox_access,
      status: r.status,
      conversationsHandled: 0,
    })));
  });
};

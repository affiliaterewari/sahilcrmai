const db = require("../database/db");

exports.getLogs = (req, res) => {
  const { type } = req.query;
  let sql = `
    SELECT l.*, u.name as user_name, u.email as user_email
    FROM logs l
    LEFT JOIN users u ON l.user_id = u.id
    WHERE 1=1
  `;
  const params = [];
  if (type && ["login_logs", "api_logs", "error_logs", "login", "api", "error"].includes(type)) {
    const typeVal = type.replace("_logs", "");
    sql += " AND l.type = ?";
    params.push(typeVal);
  }
  sql += " ORDER BY l.created_at DESC LIMIT 500";

  db.all(sql, params, (err, rows) => {
    if (err) return res.status(500).json({ message: "Database error" });
    const mapped = (rows || []).map((r) => ({
      id: r.id,
      type: r.type,
      user: r.user_name || "System",
      email: r.user_email || "",
      endpoint: r.endpoint,
      response_status: r.response_status,
      error_message: r.error_message,
      created_at: r.created_at,
    }));
    res.json(mapped);
  });
};

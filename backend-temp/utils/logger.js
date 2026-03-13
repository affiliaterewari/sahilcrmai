const db = require("../database/db");

function log(type, data) {
  const { user_id, endpoint, request_data, response_status, error_message } = data;
  db.run(
    "INSERT INTO logs (type, user_id, endpoint, request_data, response_status, error_message) VALUES (?, ?, ?, ?, ?, ?)",
    [
      type,
      user_id || null,
      endpoint || null,
      request_data ? JSON.stringify(request_data) : null,
      response_status || null,
      error_message || null,
    ],
    (err) => {
      if (err) console.error("[Logger] Failed to write log:", err.message);
    }
  );
}

module.exports = { log };

const db = require("../database/db");

const ensureBookingUsername = (userId, businessName) => {
  return new Promise((resolve) => {
    if (!businessName) {
      return resolve(null);
    }
    const base = businessName.toLowerCase().replace(/[^a-z0-9]/g, "");
    if (!base) {
      return resolve(null);
    }
    const tryCandidate = (suffix) => {
      const candidate = suffix ? `${base}${suffix}` : base;
      db.get(
        "SELECT id FROM users WHERE booking_username = ? AND id != ?",
        [candidate, userId],
        (err, row) => {
          if (err) return resolve(null);
          if (row) {
            return tryCandidate((suffix || 1) + 1);
          }
          db.run(
            "UPDATE users SET booking_username = ? WHERE id = ?",
            [candidate, userId],
            (e) => {
              if (e) return resolve(null);
              resolve(candidate);
            }
          );
        }
      );
    };
    tryCandidate("");
  });
};

exports.uploadPhoto = (req, res) => {
  const userId = req.user.id;
  if (!req.file) {
    return res.status(400).json({ message: "No file uploaded" });
  }
  // served from /uploads -> storage root
  const relativePath = `/uploads/profile/${req.file.filename}`;
  db.run(
    "UPDATE users SET profile_photo = ? WHERE id = ?",
    [relativePath, userId],
    function (err) {
      if (err) {
        return res
          .status(500)
          .json({ message: "Failed to save profile photo", error: err.message });
      }
      return res.json({ profile_photo: relativePath });
    }
  );
};

exports.getPreferences = (req, res) => {
  const userId = req.user.id;
  db.get(
    "SELECT id, business_name, theme, notifications_enabled, timezone, booking_username, profile_photo FROM users WHERE id = ?",
    [userId],
    async (err, row) => {
      if (err || !row) {
        return res.status(404).json({ message: "User not found" });
      }
      let bookingUsername = row.booking_username;
      if (!bookingUsername && row.business_name) {
        bookingUsername = await ensureBookingUsername(userId, row.business_name);
      }
      return res.json({
        theme: row.theme || "light",
        notifications_enabled: row.notifications_enabled !== 0,
        timezone: row.timezone || "UTC",
        booking_username: bookingUsername || row.booking_username || null,
        profile_photo: row.profile_photo || null,
      });
    }
  );
};

exports.savePreferences = (req, res) => {
  const userId = req.user.id;
  const { theme, notifications_enabled, timezone } = req.body || {};
  const notif = typeof notifications_enabled === "boolean"
    ? (notifications_enabled ? 1 : 0)
    : null;

  db.run(
    `
    UPDATE users
    SET
      theme = COALESCE(?, theme),
      notifications_enabled = COALESCE(?, notifications_enabled),
      timezone = COALESCE(?, timezone)
    WHERE id = ?
  `,
    [theme || null, notif, timezone || null, userId],
    function (err) {
      if (err) {
        return res.status(500).json({ message: "Failed to save preferences" });
      }
      return res.json({ success: true });
    }
  );
};


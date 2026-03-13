const db = require("../database/db");
const fs = require("fs");
const path = require("path");
const csv = require("csv-parser");

exports.createCampaign = (req, res) => {

  const userId = req.user.id;

  const {
    name,
    template,
    templateContent,
    audienceType,
    audienceData,
    scheduleType,
    scheduleAt
  } = req.body || {};

  if (!name?.trim()) {
    return res.status(400).json({ message: "Campaign name is required" });
  }

  const audienceDataStr = audienceData ? JSON.stringify(audienceData) : null;

  const schedule = scheduleType === "later" && scheduleAt ? scheduleAt : null;

  const status = scheduleType === "now" ? "running" : "scheduled";

  db.run(
    `INSERT INTO campaigns 
    (user_id, name, template_key, template_content, audience_type, audience_data, schedule_type, schedule_at, status)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      userId,
      name.trim(),
      template,
      templateContent,
      audienceType,
      audienceDataStr,
      scheduleType || "now",
      schedule,
      status
    ],
    function (err) {

      if (err) {
        return res.status(500).json({
          message: "Database error",
          error: err.message
        });
      }

      const totalContacts = audienceData?.recipients?.length || 0;

const campaignId = this.lastID;

// store total contacts in campaign
db.run(
  "UPDATE campaigns SET total_contacts = ? WHERE id = ?",
  [totalContacts, campaignId]
);

// push contacts into queue
if (totalContacts > 0) {

  const recipients = audienceData.recipients;

  recipients.forEach((r) => {

    const phone = (r.phone || r).replace(/\D/g, "");
    const name = r.name || "Customer";

    db.run(
      "INSERT OR IGNORE INTO campaign_queue (campaign_id, phone, name) VALUES (?, ?, ?)",
      [campaignId, phone, name]
    );

  });

}
      res.status(201).json({
        message: "Campaign created",
        id: campaignId,
        status
      });

    }
  );

};

exports.getCampaigns = (req, res) => {

  const userId = req.user.id;

  db.all(
    "SELECT * FROM campaigns WHERE user_id = ? ORDER BY created_at DESC",
    [userId],
    (err, rows) => {

      if (err) {
        return res.status(500).json({ message: "Database error" });
      }

      res.json(rows || []);

    }
  );

};


// pause campaign
exports.pauseCampaign = (req, res) => {

  const campaignId = req.params.id;

  db.run(
    "UPDATE campaigns SET status='paused' WHERE id=?",
    [campaignId],
    (err) => {

      if (err) {
        return res.status(500).json({
          success: false,
          message: "Failed to pause campaign"
        });
      }

      res.json({
        success: true,
        message: "Campaign paused"
      });

    }
  );

};

// resume campaign
exports.resumeCampaign = (req, res) => {

  const campaignId = req.params.id;

  db.run(
    "UPDATE campaigns SET status='running' WHERE id=?",
    [campaignId],
    (err) => {

      if (err) {
        return res.status(500).json({
          success: false,
          message: "Failed to resume campaign"
        });
      }

      res.json({
        success: true,
        message: "Campaign resumed"
      });

    }
  );

};

// stop campaign
exports.stopCampaign = (req, res) => {

  const campaignId = req.params.id;

  db.run(
    "UPDATE campaigns SET status='stopped' WHERE id=?",
    [campaignId],
    (err) => {

      if (err) {
        return res.status(500).json({
          success: false,
          message: "Failed to stop campaign"
        });
      }

      res.json({
        success: true,
        message: "Campaign stopped"
      });

    }
  );

};

// get campaign progress
exports.getCampaignProgress = (req,res)=>{

  const campaignId = req.params.id

  db.get(
    "SELECT sent, delivered, read, failed, replies, total_contacts FROM campaigns WHERE id=?",
    [campaignId],
    (err,row)=>{

      if(err || !row){
        return res.status(404).json({message:"Campaign not found"})
      }

      const total = row.total_contacts || 0
      const sent = row.sent || 0

      const progress = total > 0
        ? Math.round((sent / total) * 100)
        : 0

      res.json({
        progress,
        progress_percentage: progress,
        sent,
        delivered: row.delivered || 0,
        read: row.read || 0,
        failed: row.failed || 0,
        replies: row.replies || 0,
        total,
        total_contacts: total
      })

    }
  )

}

// delete campaign and its queued jobs
exports.deleteCampaign = (req, res) => {

  const userId = req.user.id
  const campaignId = req.params.id

  db.run(
    "DELETE FROM campaign_queue WHERE campaign_id = ?",
    [campaignId],
    (queueErr) => {
      if (queueErr) {
        return res.status(500).json({ message: "Failed to delete campaign queue" })
      }

      db.run(
        "DELETE FROM campaigns WHERE id = ? AND user_id = ?",
        [campaignId, userId],
        function (err) {
          if (err) {
            return res.status(500).json({ message: "Failed to delete campaign" })
          }
          if (this.changes === 0) {
            return res.status(404).json({ message: "Campaign not found" })
          }
          return res.json({ success: true, message: "Campaign deleted" })
        }
      )
    }
  )

}

// execute a scheduled campaign immediately
exports.executeCampaign = (req, res) => {

  const userId = req.user.id
  const campaignId = req.params.id

  db.get(
    "SELECT * FROM campaigns WHERE id = ? AND user_id = ?",
    [campaignId, userId],
    (err, campaign) => {
      if (err) {
        return res.status(500).json({ message: "Database error" })
      }
      if (!campaign) {
        return res.status(404).json({ message: "Campaign not found" })
      }

      let audienceData
      try {
        audienceData = campaign.audience_data ? JSON.parse(campaign.audience_data) : null
      } catch {
        audienceData = null
      }

      const recipients = audienceData?.recipients || []
      const totalContacts = recipients.length

      if (totalContacts > 0) {
        recipients.forEach((r) => {
          const phone = (r.phone || r).replace(/\D/g, "")
          const name = r.name || "Customer"
          db.run(
            "INSERT OR IGNORE INTO campaign_queue (campaign_id, phone, name) VALUES (?, ?, ?)",
            [campaignId, phone, name]
          )
        })
      }

      db.run(
        "UPDATE campaigns SET status='running', schedule_type='now', total_contacts=? WHERE id=?",
        [totalContacts, campaignId],
        (updateErr) => {
          if (updateErr) {
            return res.status(500).json({ message: "Failed to execute campaign" })
          }
          return res.json({
            success: true,
            message: "Campaign execution started",
            id: campaignId,
            status: "running",
          })
        }
      )
    }
  )

}

// Import contacts from CSV and push into campaign_queue
exports.importCsv = (req, res) => {
  const userId = req.user.id
  const { campaignId } = req.body || {}

  if (!campaignId) {
    return res.status(400).json({ message: "campaignId is required" })
  }

  if (!req.file || !req.file.path) {
    return res.status(400).json({ message: "CSV file is required" })
  }

  db.get(
    "SELECT id FROM campaigns WHERE id = ? AND user_id = ?",
    [campaignId, userId],
    (err, campaign) => {
      if (err) {
        return res.status(500).json({ message: "Database error" })
      }
      if (!campaign) {
        return res.status(404).json({ message: "Campaign not found" })
      }

      const rows = []
      fs.createReadStream(req.file.path)
        .pipe(csv())
        .on("data", (data) => {
          rows.push(data)
        })
        .on("end", () => {
          let inserted = 0
          rows.forEach((r) => {
            const rawPhone = r.phone || r.phone_no || ""
            const phone = String(rawPhone).replace(/\D/g, "")
            const name = r.name || "Customer"
            if (!phone) return
            db.run(
              "INSERT OR IGNORE INTO campaign_queue (campaign_id, phone, name) VALUES (?,?,?)",
              [campaignId, phone, name]
            )
            inserted += 1
          })
          fs.unlink(req.file.path, () => {})
          return res.json({ success: true, imported: inserted })
        })
        .on("error", () => {
          fs.unlink(req.file.path, () => {})
          return res.status(400).json({ message: "Failed to parse CSV" })
        })
    }
  )
}

// Export campaign report as CSV
exports.exportCampaignReport = (req, res) => {
  const campaignId = req.params.id
  const userId = req.user.id

  db.get(
    "SELECT id FROM campaigns WHERE id = ? AND user_id = ?",
    [campaignId, userId],
    (err, campaign) => {
      if (err) {
        return res.status(500).json({ message: "Database error" })
      }
      if (!campaign) {
        return res.status(404).json({ message: "Campaign not found" })
      }

      db.all(
        "SELECT phone, status, message_id FROM campaign_messages WHERE campaign_id = ?",
        [campaignId],
        (e, rows) => {
          if (e) {
            return res.status(500).json({ message: "Database error" })
          }

          res.setHeader("Content-Type", "text/csv")
          res.setHeader(
            "Content-Disposition",
            `attachment; filename=\"campaign_${campaignId}_report.csv\"`
          )

          res.write("phone,status,message_id\n")
          ;(rows || []).forEach((row) => {
            const line = [
              row.phone || "",
              row.status || "",
              row.message_id || "",
            ]
              .map((v) => `"${String(v).replace(/"/g, '""')}"`)
              .join(",")
            res.write(line + "\n")
          })
          res.end()
        }
      )
    }
  )
}
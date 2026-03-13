const mongoose = require("mongoose");

const CampaignSchema = new mongoose.Schema({

  name: {
    type: String,
    required: true
  },

  template: {
    type: String,
    required: true
  },

  templateContent: String,

  audienceType: String,

  audienceData: {
    recipients: [
      {
        phone: String,
        name: String
      }
    ]
  },

  totalContacts: Number,

  scheduleType: {
    type: String,
    enum: ["now", "later"],
    default: "now"
  },

  scheduleAt: Date,

  status: {
    type: String,
    enum: ["Draft","Scheduled","Running","Completed","Failed","Paused"],
    default: "Draft"
  },

  stats: {
    sent: { type: Number, default: 0 },
    delivered: { type: Number, default: 0 },
    read: { type: Number, default: 0 },
    clicked: { type: Number, default: 0 },
    replies: { type: Number, default: 0 },
    failed: { type: Number, default: 0 }
  }

},{ timestamps:true });

module.exports = mongoose.model("Campaign", CampaignSchema);
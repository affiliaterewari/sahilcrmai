const mongoose = require("mongoose");

const VariableSchema = new mongoose.Schema({
  variable: String,
  description: String,
  exampleValue: String
});

const ButtonSchema = new mongoose.Schema({
  type: {
    type: String,
    enum: ["quick_reply", "call", "url"]
  },
  text: String,
  value: String
});

const MediaSchema = new mongoose.Schema({
  name: String,
  url: String,
  fileType: String
});

const TemplateSchema = new mongoose.Schema({
  name: { type: String, required: true },

  language: String,
  category: String,
  purpose: String,
  type: String,

  content: String,

  variables: [VariableSchema],
  buttons: [ButtonSchema],
  media: MediaSchema,

  status: {
    type: String,
    enum: ["Approved", "Pending", "Rejected"],
    default: "Pending"
  },

  createdBy: String,

  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model("WhatsAppTemplate", TemplateSchema);
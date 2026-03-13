const express = require("express");
const router = express.Router();

const campaignController = require("../controllers/campaignController");
const authMiddleware = require("../middleware/authMiddleware");
const multer = require("multer");
const path = require("path");

const upload = multer({
  dest: path.join(__dirname, "..", "storage", "campaign-imports"),
});

// CREATE CAMPAIGN
router.post("/", authMiddleware, campaignController.createCampaign);


// GET CAMPAIGNS
router.get("/", authMiddleware, campaignController.getCampaigns);

// GET CAMPAIGN PROGRESS
router.get(
    "/:id/progress",
    authMiddleware,
    campaignController.getCampaignProgress
  )

// Add Pause / Resume / Stop Campaign APIs
router.patch(
  "/:id/pause",
  authMiddleware,
  campaignController.pauseCampaign
)

router.patch(
  "/:id/resume",
  authMiddleware,
  campaignController.resumeCampaign
)

router.patch(
  "/:id/stop",
  authMiddleware,
  campaignController.stopCampaign
)


// DELETE CAMPAIGN
router.delete("/:id", authMiddleware, campaignController.deleteCampaign);


// EXECUTE CAMPAIGN NOW
router.post("/:id/execute", authMiddleware, campaignController.executeCampaign);

// Import contacts from CSV into campaign_queue
router.post(
  "/import-csv",
  authMiddleware,
  upload.single("file"),
  campaignController.importCsv
);

// Export campaign report as CSV
router.get(
  "/:id/export",
  authMiddleware,
  campaignController.exportCampaignReport
);

module.exports = router;
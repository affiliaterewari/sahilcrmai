// Backend/routes/aiSettings.js
import express from "express";
import { saveAISettings } from "../controllers/aiSettingsController.js";

const router = express.Router();

router.post("/save", saveAISettings);

export default router;
const express = require("express")
const router = express.Router({ mergeParams: true })

const customFieldController = require("../controllers/leadCustomFieldController")
const authMiddleware = require("../middleware/authMiddleware")

router.get("/:leadId/custom-fields", authMiddleware, customFieldController.getCustomFields)
router.post("/:leadId/custom-fields", authMiddleware, customFieldController.addCustomField)
router.delete("/:leadId/custom-fields/:fieldId", authMiddleware, customFieldController.deleteCustomField)

module.exports = router


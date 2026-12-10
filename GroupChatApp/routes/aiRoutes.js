const express = require("express");
const router = express.Router();

const aiController = require("../controllers/aiController");
const authenticate = require("../middleware/authenticate");

router.post(
    "/predictive",
    authenticate,
    aiController.predictiveTyping
);

router.post(
    "/smart-replies",
    authenticate,
    aiController.smartReplies
);

module.exports = router;
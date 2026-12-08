
const express = require("express");
const router = express.Router();
const messageController = require("../controllers/messageController");
const authenticate = require("../middleware/authenticate");

// Send a message
router.post("/", authenticate, messageController.sendMessage);

// Fetch conversation history
router.get("/:receiverId", authenticate, messageController.getMessages);

module.exports = router;

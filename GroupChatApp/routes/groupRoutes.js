const express = require("express");
const router = express.Router();

const authenticate = require("../middleware/authenticate");

const {
    createGroup,
    getMyGroups,
    addMember,
    getGroupMessages
} = require("../controllers/groupController");

router.post("/", authenticate, createGroup);
router.get("/", authenticate, getMyGroups);
router.post("/:groupId/members", authenticate, addMember);
router.get("/:groupId/messages", authenticate, getGroupMessages);

module.exports = router;
const express = require("express");
const router = express.Router();

const authenticate = require("../middleware/authenticate");

const {
    createGroup,
    getMyGroups,
    addMember
} = require("../controllers/groupController");

router.post("/", authenticate, createGroup);
router.get("/", authenticate, getMyGroups);
router.post("/:groupId/members", authenticate, addMember);

module.exports = router;
const express = require("express");

const router = express.Router();

const mediaController = require("../controllers/mediaController");

const authenticate = require("../middleware/authenticate");

const upload = require("../middleware/upload");

router.post(
    "/upload",
    authenticate,
    upload.single("file"),
    mediaController.uploadMedia
);

module.exports = router;
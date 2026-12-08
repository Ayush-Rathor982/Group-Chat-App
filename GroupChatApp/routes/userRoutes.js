const express = require('express');
const router = express.Router();
const authenticate = require("../middleware/authenticate");
const userController = require('../controllers/userControllers');

router.post('/signup',userController.addUser);
router.post('/login',userController.checkUser);
router.get("/", authenticate, userController.getAllUsers);

module.exports = router;
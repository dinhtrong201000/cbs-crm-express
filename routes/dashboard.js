const express = require("express");
const router = express.Router();
const { index } = require("../controllers/dashboardController");
const { isLoggedIn } = require("../middleware/auth");

router.get("/", isLoggedIn, index);

module.exports = router;
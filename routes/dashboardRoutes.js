
const express = require("express");

const router = express.Router();

const {
    getParentDashboard
} = require("../controllers/dashboardController");

const { protect } = require("../middleware/authMiddleware");

router.get("/", protect, getParentDashboard);

module.exports = router;

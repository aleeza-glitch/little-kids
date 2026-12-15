
const express = require("express");

const router = express.Router();

const {
    createAchievement,
    getChildAchievements
} = require("../controllers/achievementController");

const { protect } = require("../middleware/authMiddleware");

router.post("/", protect, createAchievement);

router.get("/:childId", protect, getChildAchievements);

module.exports = router;

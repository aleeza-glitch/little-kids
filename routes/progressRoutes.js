
const express = require("express");

const router = express.Router();

const {
    completeLesson,
    completeActivity,
    getChildProgress
} = require("../controllers/progressController");

const { protect } = require("../middleware/authMiddleware");

// Save completed lesson
router.post("/lesson", protect, completeLesson);

// Save completed activity
router.post("/activity", protect, completeActivity);

// Get child's progress
router.get("/:childId", protect, getChildProgress);

module.exports = router;

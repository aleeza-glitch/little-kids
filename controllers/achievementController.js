
const mongoose = require("mongoose");
const Achievement = require("../models/Achievement");
const Child = require("../models/Child");

// =====================================
// 1. CREATE AN ACHIEVEMENT
// =====================================

const createAchievement = async (req, res) => {
    try {
        const {
            childId,
            title,
            description,
            badge = "star",
            category = "General"
        } = req.body;

        if (!childId || !title || !description) {
            return res.status(400).json({
                success: false,
                message: "Child ID, title and description are required."
            });
        }

        if (!mongoose.isValidObjectId(childId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid child ID."
            });
        }

        if (
            typeof title !== "string" ||
            typeof description !== "string" ||
            typeof badge !== "string" ||
            typeof category !== "string"
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid achievement details."
            });
        }

        const cleanTitle = title.trim();
        const cleanDescription = description.trim();
        const cleanBadge = badge.trim();
        const cleanCategory = category.trim();

        if (
            cleanTitle.length < 2 ||
            cleanTitle.length > 100 ||
            cleanDescription.length < 2 ||
            cleanDescription.length > 500 ||
            cleanBadge.length < 1 ||
            cleanBadge.length > 50 ||
            cleanCategory.length < 1 ||
            cleanCategory.length > 50
        ) {
            return res.status(400).json({
                success: false,
                message: "Achievement details have invalid lengths."
            });
        }

        // Verify child ownership
        const child = await Child.findOne({
            _id: childId,
            parent: req.user._id
        });

        if (!child) {
            return res.status(404).json({
                success: false,
                message: "Child profile not found."
            });
        }

        // Prevent duplicate achievement titles
        const existing = await Achievement.findOne({
            child: childId,
            title: {
                $regex: `^${cleanTitle.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`,
                $options: "i"
            }
        });

        if (existing) {
            return res.status(409).json({
                success: false,
                message: "This achievement has already been awarded."
            });
        }

        const achievement = await Achievement.create({
            child: childId,
            title: cleanTitle,
            description: cleanDescription,
            badge: cleanBadge,
            category: cleanCategory
        });

        return res.status(201).json({
            success: true,
            message: "Achievement awarded successfully!",
            achievement
        });

    } catch (error) {
        console.error("Create Achievement Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to create achievement."
        });
    }
};

// =====================================
// 2. GET CHILD'S ACHIEVEMENTS
// =====================================

const getChildAchievements = async (req, res) => {
    try {
        const { childId } = req.params;

        if (!mongoose.isValidObjectId(childId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid child ID."
            });
        }

        const child = await Child.findOne({
            _id: childId,
            parent: req.user._id
        });

        if (!child) {
            return res.status(404).json({
                success: false,
                message: "Child profile not found."
            });
        }

        const achievements = await Achievement.find({
            child: childId
        }).sort({ earnedAt: -1 });

        return res.status(200).json({
            success: true,
            count: achievements.length,
            achievements
        });

    } catch (error) {
        console.error("Get Achievements Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch achievements."
        });
    }
};

// =====================================
// EXPORT FUNCTIONS
// =====================================

module.exports = {
    createAchievement,
    getChildAchievements
};

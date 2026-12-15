

const mongoose = require("mongoose");
const Progress = require("../models/Progress");
const Child = require("../models/Child");
const Achievement = require("../models/Achievement");

// =====================================
// VALIDATE TEXT INPUT
// =====================================

const validText = (value, maxLength = 100) => {
    return (
        typeof value === "string" &&
        value.trim().length > 0 &&
        value.trim().length <= maxLength
    );
};

// =====================================
// AUTOMATIC ACHIEVEMENT SYSTEM
// =====================================

const checkAchievements = async (childId, progress) => {
    const unlockedAchievements = [];

    const lessons = progress.completedLessons.length;
    const activities = progress.completedActivities.length;
    const stars = progress.totalStars;

    const achievementRules = [
        {
            condition: lessons >= 1,
            title: "First Learning Star",
            description: "Congratulations! You completed your first lesson.",
            badge: "star",
            category: "Learning"
        },
        {
            condition: lessons >= 5,
            title: "Super Learner",
            description: "Amazing! You completed 5 learning lessons.",
            badge: "trophy",
            category: "Learning"
        },
        {
            condition: lessons >= 10,
            title: "Learning Champion",
            description: "Fantastic! You completed 10 learning lessons.",
            badge: "crown",
            category: "Learning"
        },
        {
            condition: activities >= 5,
            title: "Activity Explorer",
            description: "Wonderful! You completed 5 fun activities.",
            badge: "explorer",
            category: "Activities"
        },
        {
            condition: stars >= 20,
            title: "Star Collector",
            description: "Amazing! You collected 20 learning stars.",
            badge: "star",
            category: "Stars"
        }
    ];

    try {
        for (const rule of achievementRules) {

            if (!rule.condition) {
                continue;
            }

            const alreadyAwarded = await Achievement.findOne({
                child: childId,
                title: rule.title
            });

            if (alreadyAwarded) {
                continue;
            }

            const achievement = await Achievement.create({
                child: childId,
                title: rule.title,
                description: rule.description,
                badge: rule.badge,
                category: rule.category
            });

            unlockedAchievements.push(achievement);
        }

    } catch (error) {
        console.error("Automatic Achievement Error:", error);
    }

    return unlockedAchievements;
};

// =====================================
// 1. SAVE COMPLETED LESSON
// =====================================

const completeLesson = async (req, res) => {
    try {
        const {
            childId,
            lessonId,
            lessonName,
            category,
            starsEarned = 0,
            durationMinutes = 0
        } = req.body;

        if (
            !childId ||
            !lessonId ||
            !lessonName ||
            !category
        ) {
            return res.status(400).json({
                success: false,
                message: "Child ID and lesson details are required."
            });
        }

        if (!mongoose.isValidObjectId(childId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid child ID."
            });
        }

        if (
            !validText(lessonId) ||
            !validText(lessonName) ||
            !validText(category, 50)
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid lesson details."
            });
        }

        const stars = Number(starsEarned);
        const duration = Number(durationMinutes);

        if (
            !Number.isInteger(stars) ||
            stars < 0 ||
            !Number.isFinite(duration) ||
            duration < 0 ||
            duration > 1440
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid stars or learning time."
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

        let progress = await Progress.findOne({
            child: childId
        });

        if (!progress) {
            progress = new Progress({
                child: childId
            });
        }

        const alreadyCompleted = progress.completedLessons.some(
            lesson => lesson.lessonId === lessonId.trim()
        );

        if (alreadyCompleted) {
            return res.status(409).json({
                success: false,
                message: "This lesson has already been completed."
            });
        }

        progress.completedLessons.push({
            lessonId: lessonId.trim(),
            lessonName: lessonName.trim(),
            category: category.trim(),
            starsEarned: stars
        });

        progress.totalStars += stars;
        progress.totalLearningTimeMinutes += duration;

        await progress.save();

        // Automatically check achievements
        const unlockedAchievements = await checkAchievements(
            childId,
            progress
        );

        return res.status(200).json({
            success: true,
            message: "Lesson progress saved successfully!",
            progress,
            unlockedAchievements
        });

    } catch (error) {
        console.error("Complete Lesson Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to save lesson progress."
        });
    }
};

// =====================================
// 2. SAVE COMPLETED ACTIVITY
// =====================================

const completeActivity = async (req, res) => {
    try {
        const {
            childId,
            activityId,
            activityName,
            category,
            starsEarned = 1
        } = req.body;

        if (
            !childId ||
            !activityId ||
            !activityName ||
            !category
        ) {
            return res.status(400).json({
                success: false,
                message: "Child ID and activity details are required."
            });
        }

        if (!mongoose.isValidObjectId(childId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid child ID."
            });
        }

        if (
            !validText(activityId) ||
            !validText(activityName) ||
            !validText(category, 50)
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid activity details."
            });
        }

        const stars = Number(starsEarned);

        if (!Number.isInteger(stars) || stars < 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid stars value."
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

        let progress = await Progress.findOne({
            child: childId
        });

        if (!progress) {
            progress = new Progress({
                child: childId
            });
        }

        const alreadyCompleted = progress.completedActivities.some(
            activity => activity.activityId === activityId.trim()
        );

        if (alreadyCompleted) {
            return res.status(409).json({
                success: false,
                message: "This activity has already been completed."
            });
        }

        progress.completedActivities.push({
            activityId: activityId.trim(),
            activityName: activityName.trim(),
            category: category.trim(),
            starsEarned: stars
        });

        progress.totalStars += stars;

        await progress.save();

        // Automatically check achievements
        const unlockedAchievements = await checkAchievements(
            childId,
            progress
        );

        return res.status(200).json({
            success: true,
            message: "Activity progress saved successfully!",
            progress,
            unlockedAchievements
        });

    } catch (error) {
        console.error("Complete Activity Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to save activity progress."
        });
    }
};

// =====================================
// 3. GET CHILD LEARNING PROGRESS
// =====================================

const getChildProgress = async (req, res) => {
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

        const progress = await Progress.findOne({
            child: childId
        });

        return res.status(200).json({
            success: true,

            child: {
                id: child._id,
                name: child.name,
                age: child.age
            },

            progress: progress || {
                completedLessons: [],
                completedActivities: [],
                totalStars: 0,
                totalLearningTimeMinutes: 0
            }
        });

    } catch (error) {
        console.error("Get Progress Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch learning progress."
        });
    }
};

// =====================================
// EXPORT CONTROLLER FUNCTIONS
// =====================================

module.exports = {
    completeLesson,
    completeActivity,
    getChildProgress
};

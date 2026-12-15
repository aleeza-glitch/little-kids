
const Child = require("../models/Child");
const Progress = require("../models/Progress");
const Achievement = require("../models/Achievement");

// =====================================
// PARENT DASHBOARD
// =====================================

const getParentDashboard = async (req, res) => {
    try {

        // 1. Get parent's children
        const children = await Child.find({
            parent: req.user._id
        }).sort({ createdAt: -1 });

        // 2. Get each child's progress and achievements
        const dashboardChildren = await Promise.all(
            children.map(async (child) => {

                const progress = await Progress.findOne({
                    child: child._id
                });

                const achievements = await Achievement.find({
                    child: child._id
                }).sort({ earnedAt: -1 });

                return {
                    child: {
                        id: child._id,
                        name: child.name,
                        age: child.age,
                        avatar: child.avatar
                    },

                    progress: {
                        totalStars: progress?.totalStars || 0,

                        totalLearningTimeMinutes:
                            progress?.totalLearningTimeMinutes || 0,

                        completedLessons:
                            progress?.completedLessons || [],

                        completedActivities:
                            progress?.completedActivities || [],

                        totalCompletedLessons:
                            progress?.completedLessons?.length || 0,

                        totalCompletedActivities:
                            progress?.completedActivities?.length || 0
                    },

                    achievements
                };
            })
        );

        // 3. Calculate dashboard totals
        const summary = dashboardChildren.reduce(
            (totals, item) => {

                totals.totalStars += item.progress.totalStars;

                totals.totalCompletedLessons +=
                    item.progress.totalCompletedLessons;

                totals.totalCompletedActivities +=
                    item.progress.totalCompletedActivities;

                totals.totalAchievements +=
                    item.achievements.length;

                return totals;

            },
            {
                totalChildren: children.length,
                totalStars: 0,
                totalCompletedLessons: 0,
                totalCompletedActivities: 0,
                totalAchievements: 0
            }
        );

        // 4. Send dashboard response
        return res.status(200).json({
            success: true,
            message: "Parent dashboard data fetched successfully!",
            summary,
            children: dashboardChildren
        });

    } catch (error) {

        console.error("Parent Dashboard Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch parent dashboard."
        });
    }
};

module.exports = {
    getParentDashboard
};


const mongoose = require("mongoose");

// =====================================
// COMPLETED LESSON SCHEMA
// =====================================

const lessonSchema = new mongoose.Schema({
    lessonId: {
        type: String,
        required: true
    },

    lessonName: {
        type: String,
        required: true
    },

    category: {
        type: String,
        required: true
    },

    starsEarned: {
        type: Number,
        default: 0,
        min: 0
    },

    completedAt: {
        type: Date,
        default: Date.now
    }
});

// =====================================
// COMPLETED ACTIVITY SCHEMA
// =====================================

const activitySchema = new mongoose.Schema({
    activityId: {
        type: String,
        required: true
    },

    activityName: {
        type: String,
        required: true
    },

    category: {
        type: String,
        required: true
    },

    starsEarned: {
        type: Number,
        default: 1,
        min: 0
    },

    completedAt: {
        type: Date,
        default: Date.now
    }
});

// =====================================
// MAIN PROGRESS SCHEMA
// =====================================

const progressSchema = new mongoose.Schema(
    {
        child: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Child",
            required: true,
            unique: true
        },

        completedLessons: {
            type: [lessonSchema],
            default: []
        },

        completedActivities: {
            type: [activitySchema],
            default: []
        },

        totalStars: {
            type: Number,
            default: 0,
            min: 0
        },

        totalLearningTimeMinutes: {
            type: Number,
            default: 0,
            min: 0
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model("Progress", progressSchema);

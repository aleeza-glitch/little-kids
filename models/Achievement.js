
const mongoose = require("mongoose");

const achievementSchema = new mongoose.Schema(
    {
        child: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Child",
            required: true
        },

        title: {
            type: String,
            required: true,
            trim: true
        },

        description: {
            type: String,
            required: true
        },

        badge: {
            type: String,
            default: "star"
        },

        category: {
            type: String,
            default: "General"
        },

        earnedAt: {
            type: Date,
            default: Date.now
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model("Achievement", achievementSchema);

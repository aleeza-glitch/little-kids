
const mongoose = require("mongoose");

const childSchema = new mongoose.Schema(
    {
        parent: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        name: {
            type: String,
            required: true,
            trim: true
        },

        age: {
            type: Number,
            required: true,
            min: 3,
            max: 8
        },

        avatar: {
            type: String,
            default: "default-avatar.png"
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model("Child", childSchema);



const mongoose = require("mongoose");

const Child = require("../models/Child");
const Progress = require("../models/Progress");
const Achievement = require("../models/Achievement");

// =====================================
// 1. CREATE CHILD
// =====================================

const createChild = async (req, res) => {
    try {
        const { name, age, avatar } = req.body;

        if (typeof name !== "string" || !name.trim()) {
            return res.status(400).json({
                success: false,
                message: "Child name is required."
            });
        }

        const cleanName = name.trim();
        const childAge = Number(age);

        if (cleanName.length < 2 || cleanName.length > 30) {
            return res.status(400).json({
                success: false,
                message: "Child name must be between 2 and 30 characters."
            });
        }

        if (
            age === undefined ||
            !Number.isInteger(childAge) ||
            childAge < 3 ||
            childAge > 8
        ) {
            return res.status(400).json({
                success: false,
                message: "Child age must be between 3 and 8."
            });
        }

        if (avatar !== undefined && typeof avatar !== "string") {
            return res.status(400).json({
                success: false,
                message: "Invalid avatar."
            });
        }

        const child = await Child.create({
            parent: req.user._id,
            name: cleanName,
            age: childAge,
            ...(avatar !== undefined && { avatar })
        });

        return res.status(201).json({
            success: true,
            message: "Child profile created successfully!",
            child
        });

    } catch (error) {
        console.error("Child Registration Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to create child profile."
        });
    }
};


// =====================================
// 2. GET MY CHILDREN
// =====================================

const getMyChildren = async (req, res) => {
    try {
        const children = await Child.find({
            parent: req.user._id
        }).sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: children.length,
            children
        });

    } catch (error) {
        console.error("Get Children Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch child profiles."
        });
    }
};


// =====================================
// 3. UPDATE CHILD
// =====================================

const updateChild = async (req, res) => {
    try {
        const { name, age, avatar } = req.body;
        const updates = {};

        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid child ID."
            });
        }

        if (name !== undefined) {
            if (typeof name !== "string") {
                return res.status(400).json({
                    success: false,
                    message: "Child name must be text."
                });
            }

            const cleanName = name.trim();

            if (cleanName.length < 2 || cleanName.length > 30) {
                return res.status(400).json({
                    success: false,
                    message: "Child name must be between 2 and 30 characters."
                });
            }

            updates.name = cleanName;
        }

        if (age !== undefined) {
            const childAge = Number(age);

            if (
                !Number.isInteger(childAge) ||
                childAge < 3 ||
                childAge > 8
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Child age must be between 3 and 8."
                });
            }

            updates.age = childAge;
        }

        if (avatar !== undefined) {
            if (typeof avatar !== "string") {
                return res.status(400).json({
                    success: false,
                    message: "Invalid avatar."
                });
            }

            updates.avatar = avatar;
        }

        if (Object.keys(updates).length === 0) {
            return res.status(400).json({
                success: false,
                message: "Please provide at least one field to update."
            });
        }

        const child = await Child.findOneAndUpdate(
            {
                _id: req.params.id,
                parent: req.user._id
            },
            updates,
            {
                new: true,
                runValidators: true
            }
        );

        if (!child) {
            return res.status(404).json({
                success: false,
                message: "Child profile not found."
            });
        }

        return res.status(200).json({
            success: true,
            message: "Child profile updated successfully!",
            child
        });

    } catch (error) {
        console.error("Update Child Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to update child profile."
        });
    }
};


// =====================================
// 4. DELETE CHILD AND RELATED DATA
// =====================================

const deleteChild = async (req, res) => {
    const session = await mongoose.startSession();

    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid child ID."
            });
        }

        session.startTransaction();

        const child = await Child.findOne({
            _id: id,
            parent: req.user._id
        }).session(session);

        if (!child) {
            await session.abortTransaction();

            return res.status(404).json({
                success: false,
                message: "Child profile not found."
            });
        }

        await Progress.deleteMany({
            child: child._id
        }).session(session);

        await Achievement.deleteMany({
            child: child._id
        }).session(session);

        await Child.deleteOne({
            _id: child._id,
            parent: req.user._id
        }).session(session);

        await session.commitTransaction();

        return res.status(200).json({
            success: true,
            message: "Child profile and related data deleted successfully!"
        });

    } catch (error) {
        if (session.inTransaction()) {
            await session.abortTransaction();
        }

        console.error("Delete Child Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to delete child profile."
        });

    } finally {
        await session.endSession();
    }
};


// =====================================
// EXPORT CONTROLLERS
// =====================================

module.exports = {
    createChild,
    getMyChildren,
    updateChild,
    deleteChild
};

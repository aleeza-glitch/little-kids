
const express = require("express");

const router = express.Router();

const {
    createChild,
    getMyChildren,
    updateChild,
    deleteChild
} = require("../controllers/childController");

const { protect } = require("../middleware/authMiddleware");

// Create child
router.post("/", protect, createChild);

// Get all children
router.get("/", protect, getMyChildren);

// Update child
router.put("/:id", protect, updateChild);

// Delete child
router.delete("/:id", protect, deleteChild);

module.exports = router;

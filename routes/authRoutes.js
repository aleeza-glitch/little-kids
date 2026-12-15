
const express = require("express");

const router = express.Router();

const {
    registerUser,
    loginUser
} = require("../controllers/authController");

const { protect } = require("../middleware/authMiddleware");

// Registration API
router.post("/register", registerUser);

// Login API
router.post("/login", loginUser);

// Protected route - Get logged-in user
router.get("/me", protect, (req, res) => {
    res.status(200).json({
        success: true,
        message: "User authenticated successfully!",
        user: {
            id: req.user._id,
            name: req.user.name,
            email: req.user.email,
            role: req.user.role,
            age: req.user.age
        }
    });
});

module.exports = router;

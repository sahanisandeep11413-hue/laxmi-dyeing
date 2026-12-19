
import express from "express";
import { loginUser } from "../controllers/auth.controller.js";
import { authenticate } from "../middleware/auth.middleware.js";
import { authorizeRole } from "../middleware/role.middleware.js";

const router = express.Router();

router.post("/login", loginUser);

// Any logged-in user
router.get("/me", authenticate, (req, res) => {
    res.status(200).json({
        success: true,
        user: req.user
    });
});

// Admin only
router.get(
    "/admin-test",
    authenticate,
    authorizeRole("admin"),
    (req, res) => {
        res.status(200).json({
            success: true,
            message: "Welcome Admin"
        
        });
    }
);

export default router;





import express from "express";
import {
    generateSalary,
    getAllSalaries,
    getMySalary,
    markSalaryAsPaid,
    getDashboardStats
} from "../controllers/salary.controller.js";
import { authenticate } from "../middleware/auth.middleware.js";
import { authorizeRole } from "../middleware/role.middleware.js";

const router = express.Router();

// Admin only: Generate monthly salary
router.post(
    "/generate",
    authenticate,
    authorizeRole("admin"),
    generateSalary
);

router.get(
    "/all",
    authenticate,
    authorizeRole("admin"),
    getAllSalaries
);

router.get(
    "/my",
    authenticate,
    authorizeRole("user"),
    getMySalary
);

router.patch(
    "/:id/pay",
    authenticate,
    authorizeRole("admin"),
    markSalaryAsPaid
);

router.get(
    "/dashboard",
    authenticate,
    authorizeRole("admin"),
    getDashboardStats
);

export default router;

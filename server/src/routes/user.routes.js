
import express from "express";

import {
    createEmployee,
    getAllEmployees,
    getEmployeeById,
    updateEmployee,
    updateEmployeeStatus,
    getMyProfile
} from "../controllers/user.controller.js";

import { authenticate } from "../middleware/auth.middleware.js";
import { authorizeRole } from "../middleware/role.middleware.js";

const router = express.Router();

// Admin: Create employee
router.post(
    "/create",
    authenticate,
    authorizeRole("admin"),
    createEmployee
);

// Admin: Get all employees
router.get(
    "/all",
    authenticate,
    authorizeRole("admin"),
    getAllEmployees
);

// Employee: Get logged-in employee profile
// IMPORTANT: Keep this before /:id
router.get(
    "/me",
    authenticate,
    authorizeRole("user"),
    getMyProfile
);

// Admin: Get employee by ID
router.get(
    "/:id",
    authenticate,
    authorizeRole("admin"),
    getEmployeeById
);

// Admin: Update employee
router.patch(
    "/:id",
    authenticate,
    authorizeRole("admin"),
    updateEmployee
);

// Admin: Update employee status
router.patch(
    "/:id/status",
    authenticate,
    authorizeRole("admin"),
    updateEmployeeStatus
);

export default router;

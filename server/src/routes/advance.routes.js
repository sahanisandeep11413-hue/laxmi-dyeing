import express from "express";

import {
    createAdvanceRequest,
    getAllAdvanceRequests,
    reviewAdvanceRequest,
    getMyAdvanceHistory
} from "../controllers/advance.controller.js";

import { authenticate } from "../middleware/auth.middleware.js";
import { authorizeRole } from "../middleware/role.middleware.js";

const router = express.Router();

router.post(
    "/request",
    authenticate,
    authorizeRole("user"),
    createAdvanceRequest
);
router.get(
    "/all",
    authenticate,
    authorizeRole("admin"),
    getAllAdvanceRequests
);

router.patch(
    "/:id/review",
    authenticate,
    authorizeRole("admin"),
    reviewAdvanceRequest
);

router.get(
    "/my-history",
    authenticate,
    authorizeRole("user"),
    getMyAdvanceHistory
);


export default router;
import advanceModel from "../models/advance.model.js";
import mongoose from "mongoose";

export const createAdvanceRequest = async (req, res) => {
    try {
        const { amount, reason } = req.body;

        // Validate amount
        const advanceAmount = Number(amount);

        if (
            amount === undefined ||
            amount === null ||
            amount === "" ||
            !Number.isFinite(advanceAmount) ||
            advanceAmount <= 0
        ) {
            return res.status(400).json({
                success: false,
                message: "Please enter a valid advance amount"
            });
        }

        // Validate reason
        if (typeof reason !== "string" || !reason.trim()) {
            return res.status(400).json({
                success: false,
                message: "Please provide advance reason"
            });
        }

        // Get current month and year from server date
        const currentDate = new Date();

        const advanceRequest = await advanceModel.create({
            employee: req.user.userId,
            amount: advanceAmount,
            reason: reason.trim(),
            month: currentDate.getMonth() + 1,
            year: currentDate.getFullYear(),
            status: "pending"
        });

        return res.status(201).json({
            success: true,
            message: "Advance request submitted successfully",
            advance: advanceRequest
        });

    } catch (error) {
        console.log("Advance request error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};

export const getAllAdvanceRequests = async (req, res) => {
    try {
        const advances = await advanceModel
            .find()
            .populate("employee", "name email department")
            .populate("reviewedBy", "name email")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            totalRequests: advances.length,
            advances
        });

    } catch (error) {
        console.log("Get advance requests error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};




export const reviewAdvanceRequest = async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;

        // Validate ID
        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid advance request ID"
            });
        }

        // Validate status
        if (!["approved", "rejected"].includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Status must be approved or rejected"
            });
        }

        // Find pending request
        const advance = await advanceModel.findOne({
            _id: id,
            status: "pending"
        });

        if (!advance) {
            return res.status(404).json({
                success: false,
                message: "Pending advance request not found"
            });
        }

        advance.status = status;
        advance.reviewedBy = req.user.userId;
        advance.reviewedAt = new Date();

        await advance.save();

        return res.status(200).json({
            success: true,
            message: `Advance request ${status} successfully`,
            advance
        });

    } catch (error) {
        console.log("Review advance error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};


export const getMyAdvanceHistory = async (req, res) => {
    try {
        const advances = await advanceModel
            .find({
                employee: req.user.userId
            })
            .sort({ createdAt: -1 });

        const totalRequested = advances.reduce(
            (total, item) => total + item.amount,
            0
        );

        const totalApproved = advances
            .filter(item => item.status === "approved")
            .reduce((total, item) => total + item.amount, 0);

        const totalPending = advances
            .filter(item => item.status === "pending")
            .reduce((total, item) => total + item.amount, 0);

        const totalRejected = advances
            .filter(item => item.status === "rejected")
            .reduce((total, item) => total + item.amount, 0);

        return res.status(200).json({
            success: true,
            totalRequests: advances.length,
            summary: {
                totalRequested,
                totalApproved,
                totalPending,
                totalRejected
            },
            advances
        });

    } catch (error) {
        console.log("Advance history error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};
import jwt from "jsonwebtoken";
import userModel from "../models/user.model.js";

export const authenticate = async (req, res, next) => {
    try {
       const token =
    req.headers.authorization?.startsWith("Bearer ")
        ? req.headers.authorization.split(" ")[1]
        : req.cookies?.token;

        if (!token) {
            return res.status(401).json({
                success: false,
                message: "Please login first"
            });
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        // Check current user in database
        const currentUser = await userModel
            .findById(decoded.userId)
            .select("_id role isActive");

        if (!currentUser || !currentUser.isActive) {
            return res.status(403).json({
                success: false,
                message: "Your account is inactive or unavailable"
            });
        }

        // Check role from database
        if (currentUser.role !== decoded.role) {
            return res.status(403).json({
                success: false,
                message: "Invalid user permissions"
            });
        }

        req.user = decoded;

        next();

    } catch (error) {
        return res.status(401).json({
            success: false,
            message: "Invalid or expired token"
        });
    }
};

import "dotenv/config";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import userModel from "./models/user.model.js";

const createAdmin = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);

        console.log("MongoDB connected");

        // Check existing admin
        const existingAdmin = await userModel.findOne({
            role: "admin"
        });

        if (existingAdmin) {
            console.log("Admin already exists");
            return;
        }

        // Get admin details from environment
        const { ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;

        if (!ADMIN_NAME || !ADMIN_EMAIL || !ADMIN_PASSWORD) {
            throw new Error("Admin environment variables are missing");
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(ADMIN_PASSWORD, 12);

        // Create admin
        const admin = await userModel.create({
            name: ADMIN_NAME,
            email: ADMIN_EMAIL,
            password: hashedPassword,
            role: "admin",
            joiningDate: new Date(),
            monthlySalary: 0,
            department: "Management"
        });

        console.log("Admin created successfully:", admin.email);

    } catch (error) {
        console.log("Admin creation error:", error.message);
    } finally {
        await mongoose.disconnect();
    }
};

createAdmin();


import userModel from "../models/user.model.js";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";

export const createEmployee = async (req, res) => {
    try {
        const {
            name,
            email,
            password,
            joiningDate,
            monthlySalary,
            department
        } = req.body;

        // 1. Validate required fields
        if (
            !name ||
            !email ||
            !password ||
            !joiningDate ||
            monthlySalary === undefined
        ) {
            return res.status(400).json({
                success: false,
                message: "All required fields must be provided"
            });
        }

        // 2. Validate salary
        const salary = Number(monthlySalary);

        if (!Number.isFinite(salary) || salary < 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid monthly salary"
            });
        }

        // 3. Validate joining date
        const date = new Date(joiningDate);

        if (Number.isNaN(date.getTime())) {
            return res.status(400).json({
                success: false,
                message: "Invalid joining date"
            });
        }

        // 4. Validate password
        if (password.length < 8) {
            return res.status(400).json({
                success: false,
                message: "Password must be at least 8 characters"
            });
        }

        // 5. Check existing employee
        const existingUser = await userModel.findOne({
            email: email.trim().toLowerCase()
        });

        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: "Email already registered"
            });
        }

        // 6. Hash password
        const hashedPassword = await bcrypt.hash(password, 12);

        // 7. Create employee
        const employee = await userModel.create({
            name,
            email: email.trim().toLowerCase(),
            password: hashedPassword,
            joiningDate: date,
            monthlySalary: salary,
            department,
            role: "user"
        });

        // 8. Remove password from response
        const employeeData = employee.toObject();
        delete employeeData.password;

        return res.status(201).json({
            success: true,
            message: "Employee created successfully",
            employee: employeeData
        });

    } catch (error) {
        console.log("Create employee error:", error.message);

        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: "Email already registered"
            });
        }

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};



export const getAllEmployees = async (req, res) => {
    try {
        const employees = await userModel.find({
            role: "user"
        }).sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            totalEmployees: employees.length,
            employees
        });

    } catch (error) {
        console.log("Get employees error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};





export const getEmployeeById = async (req, res) => {
    try {
        const { id } = req.params;

        // Validate employee ID
        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid employee ID"
            });
        }

        const employee = await userModel.findOne({
            _id: id,
            role: "user"
        });

        if (!employee) {
            return res.status(404).json({
                success: false,
                message: "Employee not found"
            });
        }

        return res.status(200).json({
            success: true,
            employee
        });

    } catch (error) {
        console.log("Get employee error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};


export const updateEmployee = async (req, res) => {
    try {
        const { id } = req.params;

        // Validate employee ID
        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid employee ID"
            });
        }

        const { name, email, joiningDate, monthlySalary, department } = req.body;

        // Only allow these fields to be updated
        const updateData = {};

        if (name !== undefined) {
            if (typeof name !== "string" || !name.trim()) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid employee name"
                });
            }
            updateData.name = name.trim();
        }

        if (email !== undefined) {
            if (typeof email !== "string" || !email.trim()) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid email"
                });
            }
            updateData.email = email.trim().toLowerCase();
        }

        if (joiningDate !== undefined) {
            const date = new Date(joiningDate);

            if (Number.isNaN(date.getTime())) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid joining date"
                });
            }
            updateData.joiningDate = date;
        }

        if (monthlySalary !== undefined) {
            const salary = Number(monthlySalary);

            if (!Number.isFinite(salary) || salary < 0) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid monthly salary"
                });
            }
            updateData.monthlySalary = salary;
        }

        if (department !== undefined) {
            if (typeof department !== "string") {
                return res.status(400).json({
                    success: false,
                    message: "Invalid department"
                });
            }
            updateData.department = department.trim();
        }

        if (Object.keys(updateData).length === 0) {
            return res.status(400).json({
                success: false,
                message: "Please provide at least one field to update"
            });
        }

        const employee = await userModel.findOneAndUpdate(
            {
                _id: id,
                role: "user"
            },
            {
                $set: updateData
            },
            {
                new: true,
                runValidators: true
            }
        );

        if (!employee) {
            return res.status(404).json({
                success: false,
                message: "Employee not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Employee updated successfully",
            employee
        });

    } catch (error) {
        console.log("Update employee error:", error.message);

        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: "Email already registered"
            });
        }

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};


export const updateEmployeeStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { isActive } = req.body;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid employee ID"
            });
        }

        if (typeof isActive !== "boolean") {
            return res.status(400).json({
                success: false,
                message: "isActive must be true or false"
            });
        }

        const employee = await userModel.findOneAndUpdate(
            {
                _id: id,
                role: "user"
            },
            {
                $set: { isActive }
            },
            {
                new: true,
                runValidators: true
            }
        );

        if (!employee) {
            return res.status(404).json({
                success: false,
                message: "Employee not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: isActive
                ? "Employee activated successfully"
                : "Employee deactivated successfully",
            employee
        });

    } catch (error) {
        console.log("Update employee status error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};


export const getMyProfile = async (req, res) => {
    try {
        const employee = await userModel
            .findById(req.user.userId)
            .select("-password");

        if (!employee || employee.role !== "user") {
            return res.status(404).json({
                success: false,
                message: "Employee not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Employee profile fetched successfully",
            employee
        });

    } catch (error) {
        console.log("My profile error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};
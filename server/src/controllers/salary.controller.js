
import userModel from "../models/user.model.js";
import advanceModel from "../models/advance.model.js";
import salaryModel from "../models/salary.model.js";

// Generate monthly salary
export const generateSalary = async (req, res) => {
    try {
        const month = Number(req.body.month);
        const year = Number(req.body.year);

        if (
            !Number.isInteger(month) ||
            month < 1 ||
            month > 12 ||
            !Number.isInteger(year) ||
            year < 2000
        ) {
            return res.status(400).json({
                success: false,
                message: "Valid month and year are required"
            });
        }

        const employees = await userModel.find({
            role: "user",
            isActive: true
        });

        if (employees.length === 0) {
            return res.status(404).json({
                success: false,
                message: "No active employees found"
            });
        }

        const existingSalaries = await salaryModel.find({
            month,
            year
        }).select("employee");

        const existingEmployeeIds = new Set(
            existingSalaries.map(item => item.employee.toString())
        );

        const advances = await advanceModel.aggregate([
            {
                $match: {
                    status: "approved",
                    month,
                    year
                }
            },
            {
                $group: {
                    _id: "$employee",
                    totalAdvance: { $sum: "$amount" }
                }
            }
        ]);

        const advanceMap = new Map(
            advances.map(item => [
                item._id.toString(),
                item.totalAdvance
            ])
        );

        const salaryRecords = [];

        for (const employee of employees) {
            if (existingEmployeeIds.has(employee._id.toString())) {
                continue;
            }

            const basicSalary = Number(employee.monthlySalary || 0);

            const approvedAdvance =
                advanceMap.get(employee._id.toString()) || 0;

            if (approvedAdvance > basicSalary) {
                return res.status(400).json({
                    success: false,
                    message: `Approved advance exceeds salary for ${employee.name}`
                });
            }

            salaryRecords.push({
                employee: employee._id,
                month,
                year,
                basicSalary,
                approvedAdvance,
                netSalary: basicSalary - approvedAdvance
            });
        }

        if (salaryRecords.length === 0) {
            return res.status(409).json({
                success: false,
                message: "Salary already generated for all active employees"
            });
        }

        const generatedSalaries =
            await salaryModel.insertMany(salaryRecords);

        return res.status(201).json({
            success: true,
            message: "Monthly salary generated successfully",
            totalEmployees: generatedSalaries.length,
            salaries: generatedSalaries
        });

    } catch (error) {
        console.error("Generate Salary Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};


// Get all salaries
export const getAllSalaries = async (req, res) => {
    try {
        const month = Number(req.query.month);
        const year = Number(req.query.year);

        if (
            !Number.isInteger(month) ||
            month < 1 ||
            month > 12 ||
            !Number.isInteger(year) ||
            year < 2000
        ) {
            return res.status(400).json({
                success: false,
                message: "Valid month and year are required"
            });
        }

        const salaries = await salaryModel.find({
            month,
            year
        })
            .populate("employee", "name email department")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            totalEmployees: salaries.length,
            salaries
        });

    } catch (error) {
        console.error("Get All Salaries Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};



export const getMySalary = async (req, res) => {
    try {
        const employeeId = req.user.userId;

        console.log("Logged-in Employee ID:", employeeId);

        const salaries = await salaryModel.find({
            employee: employeeId
        });

        console.log("Salary records found:", salaries.length);
        console.log("Salary records:", salaries);

        return res.status(200).json({
            success: true,
            totalRecords: salaries.length,
            salaries
        });

    } catch (error) {
        console.error("Get My Salary Error:", error);

        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};




// Mark salary as paid
export const markSalaryAsPaid = async (req, res) => {
    try {
        const { id } = req.params;

        if (!id || !id.match(/^[0-9a-fA-F]{24}$/)) {
            return res.status(400).json({
                success: false,
                message: "Invalid salary ID"
            });
        }

        const salary = await salaryModel.findById(id);

        if (!salary) {
            return res.status(404).json({
                success: false,
                message: "Salary record not found"
            });
        }

        if (salary.paymentStatus === "paid") {
            return res.status(400).json({
                success: false,
                message: "Salary is already paid"
            });
        }

        salary.paymentStatus = "paid";
        salary.paidAt = new Date();

        await salary.save();

        return res.status(200).json({
            success: true,
            message: "Salary marked as paid successfully",
            salary
        });

    } catch (error) {
        console.error("Mark Salary Paid Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};


// Admin dashboard statistics
export const getDashboardStats = async (req, res) => {
    try {
        const month = Number(req.query.month);
        const year = Number(req.query.year);

        if (
            !Number.isInteger(month) ||
            month < 1 ||
            month > 12 ||
            !Number.isInteger(year) ||
            year < 2000
        ) {
            return res.status(400).json({
                success: false,
                message: "Valid month and year are required"
            });
        }

        const [
            totalEmployees,
            activeEmployees,
            inactiveEmployees,
            monthlySalaryStats,
            pendingAdvanceRequests,
            pendingAdvanceAmount,
            salaryStats
        ] = await Promise.all([

            userModel.countDocuments({ role: "user" }),

            userModel.countDocuments({
                role: "user",
                isActive: true
            }),

            userModel.countDocuments({
                role: "user",
                isActive: false
            }),

            // Current monthly salary of active employees
            userModel.aggregate([
                {
                    $match: {
                        role: "user",
                        isActive: true
                    }
                },
                {
                    $group: {
                        _id: null,
                        totalMonthlySalary: {
                            $sum: {
                                $ifNull: ["$monthlySalary", 0]
                            }
                        }
                    }
                }
            ]),

            advanceModel.countDocuments({
                month,
                year,
                status: "pending"
            }),

            advanceModel.aggregate([
                {
                    $match: {
                        month,
                        year,
                        status: "pending"
                    }
                },
                {
                    $group: {
                        _id: null,
                        total: { $sum: "$amount" }
                    }
                }
            ]),

            // Generated salary for selected month
            salaryModel.aggregate([
                {
                    $match: { month, year }
                },
                {
                    $group: {
                        _id: null,

                        totalSalary: {
                            $sum: "$netSalary"
                        },

                        paidSalary: {
                            $sum: {
                                $cond: [
                                    { $eq: ["$paymentStatus", "paid"] },
                                    "$netSalary",
                                    0
                                ]
                            }
                        },

                        unpaidSalary: {
                            $sum: {
                                $cond: [
                                    { $eq: ["$paymentStatus", "pending"] },
                                    "$netSalary",
                                    0
                                ]
                            }
                        },

                        generatedEmployees: {
                            $sum: 1
                        }
                    }
                }
            ])
        ]);

        const generatedSalary = salaryStats[0] || {
            totalSalary: 0,
            paidSalary: 0,
            unpaidSalary: 0,
            generatedEmployees: 0
        };

        return res.status(200).json({
            success: true,
            message: "Dashboard statistics fetched successfully",

            period: { month, year },

            employees: {
                total: totalEmployees,
                active: activeEmployees,
                inactive: inactiveEmployees
            },

            advances: {
                pendingRequests: pendingAdvanceRequests,
                pendingAmount: pendingAdvanceAmount[0]?.total || 0
            },

            salaries: {
                totalMonthlySalary:
                    monthlySalaryStats[0]?.totalMonthlySalary || 0,

                totalSalary: generatedSalary.totalSalary,
                paidSalary: generatedSalary.paidSalary,
                unpaidSalary: generatedSalary.unpaidSalary,
                generatedEmployees: generatedSalary.generatedEmployees
            }
        });

    } catch (error) {
        console.error("Dashboard Stats Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};

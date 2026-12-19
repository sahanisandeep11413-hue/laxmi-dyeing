import mongoose from "mongoose";

const salarySchema = new mongoose.Schema({

    employee: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },

    month: {
        type: Number,
        required: true,
        min: 1,
        max: 12
    },

    year: {
        type: Number,
        required: true
    },

    basicSalary: {
        type: Number,
        required: true,
        min: 0
    },

    approvedAdvance: {
        type: Number,
        default: 0,
        min: 0
    },

    netSalary: {
        type: Number,
        required: true,
        min: 0
    },

    paymentStatus: {
        type: String,
        enum: ["pending", "paid"],
        default: "pending"
    },

    paidAt: {
        type: Date,
        default: null
    }

}, {
    timestamps: true
});

// One salary record per employee per month
salarySchema.index(
    { employee: 1, month: 1, year: 1 },
    { unique: true }
);

const salaryModel = mongoose.model("Salary", salarySchema);

export default salaryModel;
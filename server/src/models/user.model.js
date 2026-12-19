
import mongoose from "mongoose";

const userSchema = new mongoose.Schema({

    name: {
        type: String,
        required: true,
        trim: true
    },

    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true
    },

    password: {
        type: String,
        required: true,
        select: false
    },

    role: {
        type: String,
        enum: ["admin", "user"],
        default: "user"
    },

    joiningDate: {
        type: Date,
        required: true
    },

    monthlySalary: {
        type: Number,
        required: true,
        min: 0
    },

    department: {
        type: String,
        trim: true
    },

    isActive: {
        type: Boolean,
        default: true
    }

}, {
    timestamps: true
});

const userModel = mongoose.model("User", userSchema);

export default userModel;

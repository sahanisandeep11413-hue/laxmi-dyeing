import mongoose from "mongoose";

const advanceSchema = new mongoose.Schema({

    employee: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },

    amount: {
        type: Number,
        required: true,
        min: 1
    },

    reason: {
        type: String,
        required: true,
        trim: true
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

    status: {
        type: String,
        enum: ["pending", "approved", "rejected"],
        default: "pending"
    },

    reviewedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        default: null
    },

    reviewedAt: {
        type: Date,
        default: null
    }

}, {
    timestamps: true
});

const advanceModel = mongoose.model("Advance", advanceSchema);

export default advanceModel;
import mongoose from "mongoose";

const collegeSchema = new mongoose.Schema({
    collegeName: {
        type: String,
        required: true,
    },
    address: {
        type: String,
    },
    admin: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Auth",
    },
});

export const College = new mongoose.model("College", collegeSchema);
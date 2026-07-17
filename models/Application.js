const mongoose = require("mongoose");

const STATUS_VALUES = [
    "Applied",
    "OA/Test",
    "Interview",
    "Offer",
    "Rejected",
    "Withdrawn",
];

const applicationSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },

        company: {
            type: String,
            required: true,
            trim: true,
        },

        role: {
            type: String,
            required: true,
            trim: true,
        },

        jobDescriptionUrl: {
            type: String,
            trim: true,
        },

        location: {
            type: String,
            trim: true,
        },

        workMode: {
            type: String,
            enum: ["Remote", "On-site", "Hybrid", "Unknown"],
            default: "Unknown",
        },

        salaryMin: {
            type: Number,
        },

        salaryMax: {
            type: Number,
        },

        currency: {
            type: String,
            default: "INR",
        },

        status: {
            type: String,
            enum: STATUS_VALUES,
            default: "Applied",
        },

        statusHistory: [
            {
                status: {
                    type: String,
                    enum: STATUS_VALUES,
                },
                changedAt: {
                    type: Date,
                    default: Date.now,
                },
                note: {
                    type: String,
                    trim: true,
                },
            },
        ],

        dateApplied: {
            type: Date,
            default: Date.now,
        },

        resumeVersion: {
            type: String,
            trim: true,
        },

        source: {
            type: String,
            enum: ["LinkedIn", "Referral", "Company Website", "Naukri", "Indeed", "Other"],
            default: "Other",
        },

        notes: {
            type: String,
            trim: true,
        },

        reminderSentAt: {
            type: Date,
        },

        isArchived: {
            type: Boolean,
            default: false,
        },
    },
    {
        timestamps: true,
    }
);

applicationSchema.statics.STATUS_VALUES = STATUS_VALUES;

module.exports = mongoose.model("Application", applicationSchema);

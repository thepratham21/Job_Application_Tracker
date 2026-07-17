const { z } = require("zod");

const STATUS_VALUES = [
    "Applied",
    "OA/Test",
    "Interview",
    "Offer",
    "Rejected",
    "Withdrawn",
];

const WORK_MODE_VALUES = ["Remote", "On-site", "Hybrid", "Unknown"];

const SOURCE_VALUES = [
    "LinkedIn",
    "Referral",
    "Company Website",
    "Naukri",
    "Indeed",
    "Other",
];

const createApplicationSchema = z.object({
    company: z
        .string({ required_error: "Company name is required" })
        .trim()
        .min(1, "Company name is required"),

    role: z
        .string({ required_error: "Role is required" })
        .trim()
        .min(1, "Role is required"),

    jobDescriptionUrl: z.string().trim().url("Enter a valid URL").optional().or(z.literal("")),
    location: z.string().trim().optional(),
    workMode: z.enum(WORK_MODE_VALUES).optional(),
    salaryMin: z.number().min(0).optional(),
    salaryMax: z.number().min(0).optional(),
    currency: z.string().trim().optional(),
    status: z.enum(STATUS_VALUES).optional(),
    dateApplied: z.coerce.date().optional(),
    resumeVersion: z.string().trim().optional(),
    source: z.enum(SOURCE_VALUES).optional(),
    notes: z.string().trim().max(2000, "Notes must be under 2000 characters").optional(),
});

const updateApplicationSchema = createApplicationSchema.partial();

const updateStatusSchema = z.object({
    status: z.enum(STATUS_VALUES, {
        errorMap: () => ({ message: `Status must be one of: ${STATUS_VALUES.join(", ")}` }),
    }),
    note: z.string().trim().max(300, "Note must be under 300 characters").optional(),
});

module.exports = {
    createApplicationSchema,
    updateApplicationSchema,
    updateStatusSchema,
    STATUS_VALUES,
};

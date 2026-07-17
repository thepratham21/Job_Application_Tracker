const { z } = require("zod");

const registerSchema = z.object({
    name: z
        .string({ required_error: "Name is required" })
        .trim()
        .min(2, "Name must be at least 2 characters"),

    email: z
        .string({ required_error: "Email is required" })
        .trim()
        .email("Enter a valid email address"),

    password: z
        .string({ required_error: "Password is required" })
        .min(6, "Password must be at least 6 characters"),
});

const loginSchema = z.object({
    email: z
        .string({ required_error: "Email is required" })
        .trim()
        .email("Enter a valid email address"),

    password: z.string({ required_error: "Password is required" }).min(1, "Password is required"),
});

const updateMeSchema = z.object({
    name: z.string().trim().min(2, "Name must be at least 2 characters").optional(),
    reminderEmail: z.string().trim().email("Enter a valid email address").optional(),
    remindersEnabled: z.boolean().optional(),
});

const forgotPasswordSchema = z.object({
    email: z
        .string({ required_error: "Email is required" })
        .trim()
        .email("Enter a valid email address"),
});

const resetPasswordSchema = z.object({
    password: z
        .string({ required_error: "Password is required" })
        .min(6, "Password must be at least 6 characters"),
});

module.exports = {
    registerSchema,
    loginSchema,
    updateMeSchema,
    forgotPasswordSchema,
    resetPasswordSchema,
};

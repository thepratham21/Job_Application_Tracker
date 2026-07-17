const express = require("express");

const router = express.Router();

const {
    registerUser,
    loginUser,
    getMe,
    updateMe,
    forgotPassword,
    resetPassword,
} = require("../controllers/auth.controller");

const authMiddleware = require("../middleware/auth.middleware");
const validate = require("../middleware/validation.middleware");

const {
    registerSchema,
    loginSchema,
    updateMeSchema,
    forgotPasswordSchema,
    resetPasswordSchema,
} = require("../validators/auth.validator");

router.post(
    "/register",
    validate(registerSchema),
    registerUser
);

router.post(
    "/login",
    validate(loginSchema),
    loginUser
);

router.get(
    "/me",
    authMiddleware,
    getMe
);

router.put(
    "/me",
    authMiddleware,
    validate(updateMeSchema),
    updateMe
);

router.post(
    "/forgot-password",
    validate(forgotPasswordSchema),
    forgotPassword
);

router.post(
    "/reset-password/:token",
    validate(resetPasswordSchema),
    resetPassword
);

module.exports = router;

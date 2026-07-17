const express = require("express");

const router = express.Router();

const {
    getApplications,
    getBoard,
    getApplication,
    createApplication,
    updateApplication,
    updateStatus,
    deleteApplication,
} = require("../controllers/application.controller");

const authMiddleware = require("../middleware/auth.middleware");
const validate = require("../middleware/validation.middleware");

const {
    createApplicationSchema,
    updateApplicationSchema,
    updateStatusSchema,
} = require("../validators/application.validator");

router.post(
    "/",
    authMiddleware,
    validate(createApplicationSchema),
    createApplication
);

router.get(
    "/",
    authMiddleware,
    getApplications
);

router.get(
    "/board",
    authMiddleware,
    getBoard
);

router.get(
    "/:id",
    authMiddleware,
    getApplication
);

router.put(
    "/:id",
    authMiddleware,
    validate(updateApplicationSchema),
    updateApplication
);

router.patch(
    "/:id/status",
    authMiddleware,
    validate(updateStatusSchema),
    updateStatus
);

router.delete(
    "/:id",
    authMiddleware,
    deleteApplication
);

module.exports = router;

const express = require("express");

const router = express.Router();

const {
    getStats,
    getTimeline,
    getFunnel,
    getStaleApplications,
} = require("../controllers/dashboard.controller");

const authMiddleware = require("../middleware/auth.middleware");

router.get(
    "/stats",
    authMiddleware,
    getStats
);

router.get(
    "/timeline",
    authMiddleware,
    getTimeline
);

router.get(
    "/funnel",
    authMiddleware,
    getFunnel
);

router.get(
    "/stale",
    authMiddleware,
    getStaleApplications
);

module.exports = router;

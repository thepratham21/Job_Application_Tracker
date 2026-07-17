const mongoose = require("mongoose");
const Application = require("../models/Application");

const getStats = async (req, res) => {
    try {
        const userId = new mongoose.Types.ObjectId(req.user.id);

        const statusCounts = await Application.aggregate([
            { $match: { userId, isArchived: false } },
            { $group: { _id: "$status", count: { $sum: 1 } } },
        ]);

        const totals = await Application.aggregate([
            { $match: { userId, isArchived: false } },
            {
                $group: {
                    _id: null,
                    totalApplications: { $sum: 1 },
                    responded: {
                        $sum: { $cond: [{ $ne: ["$status", "Applied"] }, 1, 0] },
                    },
                    reachedInterview: {
                        $sum: {
                            $cond: [{ $in: ["$status", ["Interview", "Offer"]] }, 1, 0],
                        },
                    },
                    offers: {
                        $sum: { $cond: [{ $eq: ["$status", "Offer"] }, 1, 0] },
                    },
                    rejections: {
                        $sum: { $cond: [{ $eq: ["$status", "Rejected"] }, 1, 0] },
                    },
                },
            },
        ]);

        const statusMap = statusCounts.reduce((acc, item) => {
            acc[item._id] = item.count;
            return acc;
        }, {});

        const summary = totals[0] || {
            totalApplications: 0,
            responded: 0,
            reachedInterview: 0,
            offers: 0,
            rejections: 0,
        };

        const responseRate = summary.totalApplications
            ? Number(((summary.responded / summary.totalApplications) * 100).toFixed(1))
            : 0;

        const interviewConversionRate = summary.totalApplications
            ? Number(((summary.reachedInterview / summary.totalApplications) * 100).toFixed(1))
            : 0;

        const offerRate = summary.totalApplications
            ? Number(((summary.offers / summary.totalApplications) * 100).toFixed(1))
            : 0;

        return res.status(200).json({
            success: true,
            statusCounts: statusMap,
            totalApplications: summary.totalApplications,
            responseRate,
            interviewConversionRate,
            offerRate,
            offers: summary.offers,
            rejections: summary.rejections,
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

const getTimeline = async (req, res) => {
    try {
        const userId = new mongoose.Types.ObjectId(req.user.id);
        const groupBy = req.query.groupBy === "month" ? "month" : "week";

        const dateFormat = groupBy === "month" ? "%Y-%m" : "%Y-%U";

        const timeline = await Application.aggregate([
            { $match: { userId, isArchived: false } },
            {
                $group: {
                    _id: { $dateToString: { format: dateFormat, date: "$dateApplied" } },
                    count: { $sum: 1 },
                },
            },
            { $sort: { _id: 1 } },
        ]);

        return res.status(200).json({
            success: true,
            timeline,
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

const getFunnel = async (req, res) => {
    try {
        const userId = new mongoose.Types.ObjectId(req.user.id);
        const stageOrder = ["Applied", "OA/Test", "Interview", "Offer"];

        const results = await Application.aggregate([
            { $match: { userId, isArchived: false } },
            { $unwind: "$statusHistory" },
            { $match: { "statusHistory.status": { $in: stageOrder } } },
            {
                $group: {
                    _id: "$statusHistory.status",
                    applicationIds: { $addToSet: "$_id" },
                },
            },
            {
                $project: {
                    _id: 1,
                    count: { $size: "$applicationIds" },
                },
            },
        ]);

        const countMap = results.reduce((acc, item) => {
            acc[item._id] = item.count;
            return acc;
        }, {});

        const funnel = stageOrder.map((stage) => ({
            stage,
            count: countMap[stage] || 0,
        }));

        return res.status(200).json({
            success: true,
            funnel,
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

const getStaleApplications = async (req, res) => {
    try {
        const staleDays = Number(process.env.REMINDER_STALE_DAYS) || 7;
        const cutoff = new Date(Date.now() - staleDays * 24 * 60 * 60 * 1000);

        const staleApplications = await Application.find({
            userId: req.user.id,
            isArchived: false,
            status: { $in: ["Applied", "OA/Test", "Interview"] },
            updatedAt: { $lte: cutoff },
        }).sort({ updatedAt: 1 });

        return res.status(200).json({
            success: true,
            staleApplications,
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

module.exports = {
    getStats,
    getTimeline,
    getFunnel,
    getStaleApplications,
};

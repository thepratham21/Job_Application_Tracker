const Application = require("../models/Application");

const getApplications = async (req, res) => {
    try {
        const {
            status,
            search,
            source,
            workMode,
            sortBy = "dateApplied",
            order = "desc",
        } = req.query;

        const page = Number(req.query.page) || 1;
        const limit = Number(req.query.limit) || 20;
        const skip = (page - 1) * limit;

        const query = {
            userId: req.user.id,
            isArchived: false,
        };

        if (status) query.status = status;
        if (source) query.source = source;
        if (workMode) query.workMode = workMode;

        if (search) {
            query.$or = [
                { company: { $regex: search, $options: "i" } },
                { role: { $regex: search, $options: "i" } },
                { notes: { $regex: search, $options: "i" } },
            ];
        }

        const sortOrder = order === "asc" ? 1 : -1;

        const applications = await Application.find(query)
            .sort({ [sortBy]: sortOrder })
            .skip(skip)
            .limit(limit);

        const totalApplications = await Application.countDocuments(query);

        return res.status(200).json({
            success: true,
            page,
            limit,
            totalApplications,
            totalPages: Math.ceil(totalApplications / limit),
            applications,
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Returns applications grouped by status — shaped for a Kanban board
const getBoard = async (req, res) => {
    try {
        const applications = await Application.find({
            userId: req.user.id,
            isArchived: false,
        }).sort({ updatedAt: -1 });

        const board = Application.STATUS_VALUES.reduce((acc, status) => {
            acc[status] = applications.filter((app) => app.status === status);
            return acc;
        }, {});

        return res.status(200).json({
            success: true,
            board,
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

const getApplication = async (req, res) => {
    try {
        const { id } = req.params;

        const application = await Application.findById(id);

        if (!application) {
            return res.status(404).json({
                success: false,
                message: "Application not found.",
            });
        }

        if (application.userId.toString() !== req.user.id) {
            return res.status(403).json({
                success: false,
                message: "You are not authorized to view this application.",
            });
        }

        return res.status(200).json({
            success: true,
            application,
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

const createApplication = async (req, res) => {
    try {
        const status = req.body.status || "Applied";

        const application = await Application.create({
            ...req.body,
            userId: req.user.id,
            status,
            statusHistory: [{ status }],
        });

        return res.status(201).json({
            success: true,
            message: "Application added successfully.",
            application,
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

const updateApplication = async (req, res) => {
    try {
        const { id } = req.params;

        const application = await Application.findById(id);

        if (!application) {
            return res.status(404).json({
                success: false,
                message: "Application not found.",
            });
        }

        if (application.userId.toString() !== req.user.id) {
            return res.status(403).json({
                success: false,
                message: "You are not authorized to update this application.",
            });
        }

        const { status, statusHistory, userId, ...safeUpdates } = req.body;

        Object.assign(application, safeUpdates);

        await application.save();

        return res.status(200).json({
            success: true,
            message: "Application updated successfully.",
            application,
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

const updateStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status, note } = req.body;

        const application = await Application.findById(id);

        if (!application) {
            return res.status(404).json({
                success: false,
                message: "Application not found.",
            });
        }

        if (application.userId.toString() !== req.user.id) {
            return res.status(403).json({
                success: false,
                message: "You are not authorized to update this application.",
            });
        }

        application.status = status;
        application.statusHistory.push({ status, note });
        application.reminderSentAt = undefined;

        await application.save();

        return res.status(200).json({
            success: true,
            message: "Status updated successfully.",
            application,
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

const deleteApplication = async (req, res) => {
    try {
        const { id } = req.params;

        const application = await Application.findById(id);

        if (!application) {
            return res.status(404).json({
                success: false,
                message: "Application not found.",
            });
        }

        if (application.userId.toString() !== req.user.id) {
            return res.status(403).json({
                success: false,
                message: "You are not authorized to delete this application.",
            });
        }

        await Application.findByIdAndDelete(id);

        return res.status(200).json({
            success: true,
            message: "Application deleted successfully.",
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

module.exports = {
    getApplications,
    getBoard,
    getApplication,
    createApplication,
    updateApplication,
    updateStatus,
    deleteApplication,
};

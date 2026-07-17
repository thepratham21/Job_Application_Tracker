const cron = require("node-cron");

const Application = require("../models/Application");
const sendEmail = require("./sendEmail");

const buildDigestHtml = (name, applications) => {
    const rows = applications
        .map(
            (app) =>
                `<li><strong>${app.company}</strong> — ${app.role} (status: ${app.status}, last updated ${new Date(
                    app.updatedAt
                ).toLocaleDateString()})</li>`
        )
        .join("");

    return `
        <p>Hi ${name},</p>
        <p>These applications haven't moved in a while — might be worth a follow-up:</p>
        <ul>${rows}</ul>
        <p>— Job Tracker</p>
    `;
};

const runReminderSweep = async () => {
    try {
        const staleDays = Number(process.env.REMINDER_STALE_DAYS) || 7;
        const cutoff = new Date(Date.now() - staleDays * 24 * 60 * 60 * 1000);

        console.log(`[reminderJob] Running stale-application sweep (cutoff: ${cutoff.toISOString()})`);

        const staleApplications = await Application.find({
            isArchived: false,
            status: { $in: ["Applied", "OA/Test", "Interview"] },
            updatedAt: { $lte: cutoff },
            $or: [{ reminderSentAt: { $exists: false } }, { reminderSentAt: { $lte: cutoff } }],
        }).populate("userId", "name email reminderEmail remindersEnabled");

        const byUser = staleApplications.reduce((acc, app) => {
            const user = app.userId;

            if (!user || !user.remindersEnabled) {
                return acc;
            }

            const key = user._id.toString();

            if (!acc[key]) {
                acc[key] = { user, applications: [] };
            }

            acc[key].applications.push(app);

            return acc;
        }, {});

        for (const { user, applications } of Object.values(byUser)) {
            try {
                await sendEmail({
                    to: user.reminderEmail || user.email,
                    subject: `Follow-up reminder: ${applications.length} application(s) need attention`,
                    html: buildDigestHtml(user.name, applications),
                });

                const ids = applications.map((app) => app._id);

                await Application.updateMany(
                    { _id: { $in: ids } },
                    { $set: { reminderSentAt: new Date() } }
                );

                console.log(`[reminderJob] Sent digest to ${user.email} (${applications.length} apps)`);
            } catch (error) {
                console.error(`[reminderJob] Failed to email ${user.email}:`, error.message);
            }
        }

        console.log(`[reminderJob] Sweep complete. ${Object.keys(byUser).length} user(s) notified.`);
    } catch (error) {
        console.error("[reminderJob] Sweep failed:", error.message);
    }
};

const scheduleReminderJob = () => {
    const schedule = process.env.REMINDER_CRON || "0 9 * * *";

    cron.schedule(schedule, runReminderSweep);

    console.log(`[reminderJob] Scheduled with cron pattern "${schedule}"`);
};

module.exports = { scheduleReminderJob, runReminderSweep };

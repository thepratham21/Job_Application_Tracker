const dotenv = require("dotenv");
dotenv.config();

const app = require("./app");
const connectDB = require("./config/db");
const { scheduleReminderJob } = require("./utils/reminderJob");

const PORT = process.env.PORT || 5000;

const startServer = async () => {
    await connectDB();

    scheduleReminderJob();

    app.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);
    });
};

startServer();

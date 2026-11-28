const path = require('node:path');
require('dotenv').config({ path: path.join(__dirname, '.env') });

console.info(process.env.GROQ_API_KEY?.trim()
    ? 'Groq AI formatting is configured.'
    : 'GROQ_API_KEY is not set; AI formatting will be unavailable.');

const app = require('./app');
const connectDB = require('./config/db');

process.on('uncaughtException', (err) => {
    console.error(`Uncaught Exception: ${err.message}`);
    process.exit(1);
});

const startServer = async () => {
    await connectDB();

    const port = process.env.PORT || 5000;
    const server = app.listen(port, () => {
        console.info(`Server is running on port ${port}`);
    });

    process.on('unhandledRejection', (err) => {
        console.error(`Unhandled Rejection: ${err.message}`);
        server.close(() => process.exit(1));
    });
};

startServer().catch((err) => {
    console.error(`Server failed to start: ${err.message}`);
    process.exitCode = 1;
});

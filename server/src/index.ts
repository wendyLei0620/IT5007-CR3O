import { config } from 'dotenv';
import app from './app.js';
import connectDB from './config/db.js';

config();

const PORT = process.env.PORT ? Number(process.env.PORT) : 4000;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/course_project_db';

async function start() {
    await connectDB(MONGO_URI);
    app.listen(PORT, () => {
        console.log(`Server is running on http://localhost:${PORT}`);
    })
}

start().catch(err => {
    console.error('Failed to start server:', err);
    process.exit(1);
});
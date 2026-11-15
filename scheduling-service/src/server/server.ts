import express from 'express'
import { readUser } from '../utils/userDataReader';
import appointmentRouter from './SessionRouters'
import completionRouter from './CompletionRouter';
import { initializeDatabase, closeDatabase, checkDatabase, cancelExpiredPending } from '../db/db';

const app = express();

app.get('/health', async (_req, res) => {
    try {
        await checkDatabase();
        res.json({ status: 'ok' });
    } catch {
        res.status(503).json({ status: 'unavailable' });
    }
});
app.use(express.json());
app.use('/internal/appointments', completionRouter);
app.use(readUser);
app.use('/api/appointments', appointmentRouter)

const PORT = process.env.APPOINTMENTS_PORT || 8080;
async function start() {
    try {
        await initializeDatabase();
        await cancelExpiredPending();
        let expiryRunning = false;
        const expiryTimer = setInterval(async () => {
            if (expiryRunning) return;
            expiryRunning = true;
            try { await cancelExpiredPending(); }
            catch (error) { console.error('Pending appointment expiry failed:', error); }
            finally { expiryRunning = false; }
        }, 30000);
        expiryTimer.unref();
        const server = app.listen(PORT, () => {
            console.log(`server running on port ${PORT}`);
        });
        const shutdown = () => {
            clearInterval(expiryTimer);
            server.close(() => {
                closeDatabase().then(() => process.exit(0)).catch(() => process.exit(1));
            });
        };
        process.once('SIGTERM', shutdown);
        process.once('SIGINT', shutdown);
    } catch (error) {
        console.error('Database initialization failed:', error);
        await closeDatabase();
        process.exitCode = 1;
    }
}

void start();

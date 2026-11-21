import { Router } from 'express';
import type { UUID } from 'node:crypto';
import { completeSession, startSession } from '../db/db';
import { Fail, Success } from '../utils/resultStat';

const router = Router();

const isSessionId = (id: unknown): id is UUID =>
    typeof id === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);

router.post('/:sessionId/start', async (req, res) => {
    const id = req.params.sessionId;
    if (!isSessionId(id)) {
        return Fail(res, 'Invalid appointment ID', 400);
    }
    try {
        const session = await startSession(id);
        if (session?.status !== 'started' || !session.actual_started_at) {
            return Fail(res, 'Appointment cannot be started', 409);
        }
        return Success(res, 'Session started successfully.', session, 200);
    } catch (error) {
        console.error('Failed to start session:', error);
        return Fail(res, 'Internal server error', 500);
    }
});

router.post('/:sessionId/complete', async (req, res) => {
    const id = req.params.sessionId;
    if (!isSessionId(id)) {
        return Fail(res, 'Invalid appointment ID', 400);
    }
    try {
        const session = await completeSession(id);
        if (!session) return Fail(res, 'Session not found', 404);
        if (session.status !== 'completed') return Fail(res, 'Cannot complete this appointment', 409);
        return Success(res, 'Session completed successfully.', session, 200);
    } catch (error) {
        console.error('Failed to complete session:', error);
        return Fail(res, 'Internal server error', 500);
    }
});

export default router;

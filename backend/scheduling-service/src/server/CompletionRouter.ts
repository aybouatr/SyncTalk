import { Router } from 'express';
import { timingSafeEqual, type UUID } from 'node:crypto';
import { completeSession, getSessionById } from '../db/db';
import { Fail, Success } from '../utils/resultStat';

const router = Router();

// Internal call-service API. Configure a separate secret; never send it to browsers.
router.use((req, res, next) => {
    const secret = process.env.SCHEDULING_INTERNAL_TOKEN;
    if (!secret) return Fail(res, 'Call completion is not configured', 503);
    const expected = Buffer.from(`Bearer ${secret}`);
    const received = Buffer.from(req.headers.authorization ?? '');
    if (received.length !== expected.length || !timingSafeEqual(received, expected)) {
        return Fail(res, 'Unauthorized', 401);
    }
    next();
});

function utcDate(value: unknown): Date | null {
    if (typeof value !== 'string' ||
        !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,3})?Z$/.test(value)) return null;
    const date = new Date(value);
    return Number.isFinite(date.getTime()) && date.toISOString().slice(0,19) === value.slice(0,19) ? date : null;
}

router.post('/:sessionId/complete', async (req, res) => {
    const id = req.params.sessionId;
    if (typeof id !== 'string' || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) {
        return Fail(res, 'Invalid appointment ID', 400);
    }
    const startedAt = utcDate(req.body?.started_at);
    const endedAt = utcDate(req.body?.ended_at);
    if (!startedAt || !endedAt || endedAt <= startedAt || endedAt.getTime() > Date.now() ||
        endedAt.getTime() - startedAt.getTime() > 86400000) {
        return Fail(res, 'Provide actual UTC start/end timestamps, in the past, at most 24 hours apart', 400);
    }
    try {
        if (!await getSessionById(id as UUID)) return Fail(res, 'Session not found', 404);
        const session = await completeSession(id as UUID, startedAt, endedAt);
        if (!session) return Fail(res, 'Cannot complete this appointment or change recorded times', 409);
        return Success(res, 'Session completed successfully.', session, 200);
    } catch (error) {
        console.error('Failed to complete session:', error);
        return Fail(res, 'Internal server error', 500);
    }
});

export default router;

import { Router } from 'express';
import type { UUID } from 'node:crypto';
import { completeSession, getSessionById, startSession } from '../db/db';
import { Fail, Success } from '../utils/resultStat';

const router = Router();

function utcDate(value: unknown): Date | null {
    if (typeof value !== 'string' ||
        !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,3})?Z$/.test(value)) return null;
    const date = new Date(value);
    return Number.isFinite(date.getTime()) && date.toISOString().slice(0,19) === value.slice(0,19) ? date : null;
}

const isSessionId = (id: unknown): id is UUID =>
    typeof id === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);

function isStudentId(value: unknown): value is number {
    return typeof value === 'number' && Number.isSafeInteger(value) && value > 0;
}

router.post('/:sessionId/start', async (req, res) => {
    const id = req.params.sessionId;
    const { user_a: userA, user_b: userB } = req.body ?? {};
    const startedAt = utcDate(req.body?.started_at);
    if (!isSessionId(id) || !isStudentId(userA) || !isStudentId(userB) || userA === userB) {
        return Fail(res, 'Provide a valid appointment ID and two different student IDs', 400);
    }
    if (!startedAt || startedAt.getTime() > Date.now()) {
        return Fail(res, 'Provide an actual UTC start timestamp in the past', 400);
    }
    try {
        const session = await startSession(id, userA, userB, startedAt);
        if (!session) return Fail(res, 'Appointment cannot be started for these students', 409);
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
    const endedAt = utcDate(req.body?.ended_at);
    if (!endedAt || endedAt.getTime() > Date.now()) {
        return Fail(res, 'Provide an actual UTC end timestamp in the past', 400);
    }
    // Accept the old two-timestamp payload for appointments without a saved start.
    const legacyStartInput = req.body?.started_at;
    const legacyStartedAt = utcDate(legacyStartInput);
    if (legacyStartInput !== undefined &&
        (!legacyStartedAt || endedAt <= legacyStartedAt || endedAt.getTime() - legacyStartedAt.getTime() > 86400000)) {
        return Fail(res, 'The optional UTC start must be before the end and at most 24 hours earlier', 400);
    }
    try {
        if (!await getSessionById(id)) return Fail(res, 'Session not found', 404);
        const session = await completeSession(id, endedAt, legacyStartedAt);
        if (!session) return Fail(res, 'Cannot complete this appointment or change recorded times', 409);
        return Success(res, 'Session completed successfully.', session, 200);
    } catch (error) {
        console.error('Failed to complete session:', error);
        return Fail(res, 'Internal server error', 500);
    }
});

export default router;

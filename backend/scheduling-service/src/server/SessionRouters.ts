
import { Request, Response, Router } from 'express';
import { SessionDataGet, SESSION_DURATION_MINUTES } from '../utils/types';
import { UUID } from 'node:crypto';
import { Success, Fail } from '../utils/resultStat';
import {
    createNewSession,
    BookingConflict,
    getSessionById,
    getAllSessionsBelongsToUserId,
    updateSessionStatus,
    getSessionStats
} from '../db/db';

import { sendAppointmentNotifications, sendCancellationNotifications } from '../services/appointmentNotifications';
import { appointmentsWithPartners, getPartnerProfile, ProfileLookupError } from '../services/partnerProfiles';

const router = Router();

// The requester comes from the verified gateway header, not the request body.
router.post('/', async (req: Request, res: Response) => {
    const userId = req.user?.id;
    if (!userId) return Fail(res, 'Unauthorized', 401);
    const body = req.body;
    if (!body || typeof body !== 'object' || Array.isArray(body)) {
        return Fail(res, 'Expected a JSON object', 400);
    }
    // if (body.user_a !== undefined && body.user_a !== userId) {
    //     return Fail(res, 'Cannot create an appointment as another student', 403);
    // }
    if (!Number.isSafeInteger(body.user_b) || body.user_b <= 0 || body.user_b === userId) {
        return Fail(res, 'user_b must be a different positive numeric student ID', 400);
    }
    // if (body.duration_minutes !== undefined && body.duration_minutes !== SESSION_DURATION_MINUTES) {
    //     return Fail(res, 'Appointments last 7 minutes', 400);
    // }
    // Require an unambiguous UTC timestamp; reject normalized dates such as Feb 30.
    if (typeof body.start_at !== 'string' ||
        !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,3})?Z$/.test(body.start_at)) {
        return Fail(res, 'start_at must be a UTC ISO timestamp ending in Z', 400);
    }
    const startAt = new Date(body.start_at);
    if (!Number.isFinite(startAt.getTime()) || startAt.getTime() <= Date.now() ||
        startAt.toISOString().slice(0, 19) !== body.start_at.slice(0, 19)) {
        return Fail(res, 'start_at must be a valid future date', 400);
    }
    try {
        await getPartnerProfile(body.user_b, req.user!);
        const result = await createNewSession({ user_a: userId, user_b: body.user_b, start_at: startAt });
        // A notification outage must not turn a committed booking into a failed request.
        await sendAppointmentNotifications(result.id).catch(error => {
            console.error('Invitation delivery check failed:', error);
        });
        return Success(res, 'Session created successfully.', result, 201);
    } catch (error) {
        if (error instanceof ProfileLookupError) return Fail(res, error.message, error.status);
        if (error instanceof BookingConflict) return Fail(res, error.message, 409);
        console.error('Error creating session:', error);
        return Fail(res, 'Internal server error occurred.', 500);
    }
});

// Must precede /:sessionId so "stats" is not parsed as an appointment ID.
router.get('/stats', async (req: Request, res: Response) => {
    const userId = req.user?.id;
    if (!userId) return Fail(res, 'Unauthorized', 401);
    try {
        const data = await getSessionStats(userId);
        return res.status(200).json({ success: true,
            message: 'Session statistics retrieved successfully.', data });
    } catch (error) {
        console.error('Failed to read session statistics:', error);
        return Fail(res, 'Internal server error', 500);
    }
});

// get session by id
router.get('/:sessionId', async (req : Request, res : Response) => {
    try {
        const id = req.params.sessionId;
        const userId = req.user?.id;

        if (!userId) return Fail(res, 'Unauthorized', 401);
        if (typeof id !== 'string' ||
            !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) {
            return Fail(res, 'invalid session id', 400);
        }
        
        const session : SessionDataGet | null = await getSessionById(id as UUID);

        if (!session) {
            return Fail(res, 'sessionId not found', 404);
        }

        if (userId !== session.user_a && userId !== session.user_b) {
            return Fail(res, 'User does not have access to this session', 403);
        }

        return Success(res, '', session, 200);
    }
    catch(error) {
        return Fail(res, 'Internal server error', 500);
    }
});

// get all sessions belongs to user ?id
router.get('/', async (req : Request, res : Response) => {
    try {
        const userId = req.user?.id;

        if (!userId) {
            return Fail(res, '', 401);
        }

        const sessions : SessionDataGet[] = await getAllSessionsBelongsToUserId(userId);

        const data = await appointmentsWithPartners(sessions, req.user!);
        return res.status(200).json({ success: true, message: 'Appointments retrieved successfully.', data });
    }
    catch (error) {
        if (error instanceof ProfileLookupError) return Fail(res, error.message, error.status);
        return Fail(res, 'server error', 500);
    }
});

// The invitee accepts or declines. The proposer can cancel while pending, and either can cancel once confirmed.
router.patch('/:sessionId/status', async (req: Request, res: Response) => {
    const userId = req.user?.id;
    if (!userId) return Fail(res, 'Unauthorized', 401);
    const sessionId = req.params.sessionId;
    if (typeof sessionId !== 'string' ||
        !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(sessionId)) {
        return Fail(res, 'Invalid appointment ID', 400);
    }
    const status = req.body?.status;
    if (!['confirmed', 'declined', 'cancelled'].includes(status)) {
        return Fail(res, 'status must be confirmed, declined or cancelled', 400);
    }
    try {
        const session = await getSessionById(sessionId as UUID);
        if (!session) return Fail(res, 'Session not found', 404);
        if (userId !== session.user_a && userId !== session.user_b) {
            return Fail(res, 'User does not have access to this session', 403);
        }
        if (status !== 'cancelled' && userId !== session.user_b) {
            return Fail(res, 'Only the invited student can confirm or decline', 403);
        }
        if (status === 'cancelled' && session.status === 'pending' && userId !== session.user_a) {
            return Fail(res, 'Only the proposer can cancel a pending appointment', 403);
        }
        const result = await updateSessionStatus(status, sessionId as UUID, userId);
        if (!result) return Fail(res, 'This status transition is no longer allowed', 409);
        const notification = status === 'cancelled'
            ? sendCancellationNotifications(result, userId)
            : sendAppointmentNotifications(result.id);
        await notification.catch(error => {
            console.error('Appointment status notification delivery check failed:', error);
        });
        return Success(res, 'Session status updated successfully.', result, 200);
    } catch (error) {
        console.error('Failed to update session status:', error);
        return Fail(res, 'Internal server error', 500);
    }
});

export default router;

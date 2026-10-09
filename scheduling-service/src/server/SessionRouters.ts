
import { Request, Response, Router } from 'express';
import { SessionDataInsert, SessionDataGet } from '../utils/types';
import { UUID } from 'node:crypto';
import { Success, Fail } from '../utils/resultStat';
import {
    createNewSession,
    getSessionById,
    getAllSessionsBelongsToUserId,
    updateSessionStatus
} from '../db/db';

const router = Router();

// create new session 
router.post('/', async (req : Request, res : Response) => {
    try {
        const session : SessionDataInsert = req.body;
        const requested_id = req.user?.id;

        if (requested_id != session.user_a) {
            return Fail(res, 'User ID does not match session owner.', 400);
        }

        console.log(session);
        const result : SessionDataGet = await createNewSession(session);
        // const notifyResult = await fetch();  // send to notification service { waiting for notification service to be ready}
        return Success(res, 'Session created successfully.', result, 201);
    }
    catch(error) {
        console.error('Error creating session:', error);
        return Fail(res, 'Internal server error occurred.', 500);
    }
});

// get session by id
router.get('/:sessionId', async (req : Request, res : Response) => {
    try {
        const { id } = req.params;
        const userId = req.user?.id;

        if (typeof id !== 'string' || id.trim() === '') {
            return Fail(res, 'invalid session id', 400);
        }
        
        const session : SessionDataGet | null = await getSessionById(id as UUID);

        if (!session) {
            return Fail(res, 'sessionId not found', 404);
        }

        if (userId !== session.user_a && userId != session.user_b) {
            return Fail(res, '', 401);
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

        const sessions : SessionDataGet[] = await getAllSessionsBelongsToUserId(userId as UUID);

        return Success(res, '', sessions, 200);
    }
    catch (error) {
        return Fail(res, 'server error', 500);
    }
});

// update session status
router.patch('/:sessionId/status', async (req : Request, res : Response) => {
    try {
        const userId = req.user?.id;
        const sessionId = req.params.sessionId;
        const { status } = req.body;
        
        const session : SessionDataGet | null = await getSessionById(sessionId as UUID);

        if (!session) {
            return Fail(res, 'Session not found', 404);
        }

        if (userId !== session.user_a && userId !== session.user_b) {
            return Fail(res, 'User does not have access to this session', 403);
        }

        const result : SessionDataGet = await updateSessionStatus(status as string, sessionId as UUID);
        return Success(res, 'data updated seccussfully', result, 200);
    }
    catch(error) {
        console.error('error internal', error);
        return Fail(res, 'internal server error', 500);
    }
});

export default router;
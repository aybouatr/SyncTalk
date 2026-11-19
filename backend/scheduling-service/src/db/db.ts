import { Pool, types as pgTypes } from 'pg'
import fs from 'fs'
import { fileURLToPath } from 'node:url'
import { UUID } from 'crypto';
import { SessionDataInsert, SessionDataGet, StudentId, SESSION_DURATION_MINUTES, SessionStats, AppointmentNotification } from '../utils/types';
import { 
    INSERT_NEW_SESSION ,
    SELECT_SESSION_BY_ID,
    SELECT_SESSIONS_BELONG_TO_USER_ID,
    UPDATE_SESSION_STATUS,
    SELECT_BOOKING_CONFLICT,
    SELECT_SESSION_STATS,
    COMPLETE_SESSION,
    SELECT_COMPLETION_RETRY,
    CANCEL_EXPIRED_PENDING,
    ENQUEUE_DUE_REMINDERS,
    CLAIM_PENDING_NOTIFICATIONS,
    MARK_NOTIFICATION_DELIVERED,
    INSERT_APPOINTMENT_INVITATION
} from './queries' 


const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    // PostgreSQL returns BIGINT as text by default; expose numeric student IDs.
    types: {
        getTypeParser(oid: number) {
            if (oid !== 20) return pgTypes.getTypeParser(oid);
            return (value: string) => {
                const number = Number(value);
                if (!Number.isSafeInteger(number)) throw new Error('BIGINT exceeds JavaScript safe integer range');
                return number;
            };
        },
    },
    max: 20,
    idleTimeoutMillis: 10000,
    connectionTimeoutMillis: 2000,
});

// A lost idle connection must not crash the server; readiness reports the outage.
pool.on('error', error => console.error('Idle database connection failed:', error.message));

export async function initializeDatabase(): Promise<void> {
    const migrationPath = fileURLToPath(new URL('../../migrations/init.sql', import.meta.url));
    const idMigrationPath = fileURLToPath(new URL('../../migrations/002_student_ids.sql', import.meta.url));
    await pool.query(fs.readFileSync(migrationPath, 'utf8'));
    await pool.query(fs.readFileSync(idMigrationPath, 'utf8'));
    const durationPath = fileURLToPath(new URL('../../migrations/003_session_duration.sql', import.meta.url));
    await pool.query(fs.readFileSync(durationPath, 'utf8'));
    const statsPath = fileURLToPath(new URL('../../migrations/004_session_statistics.sql', import.meta.url));
    await pool.query(fs.readFileSync(statsPath, 'utf8'));
    const sevenMinutePath = fileURLToPath(new URL('../../migrations/005_seven_minute_sessions.sql', import.meta.url));
    await pool.query(fs.readFileSync(sevenMinutePath, 'utf8'));
    const remindersPath = fileURLToPath(new URL('../../migrations/006_appointment_notifications.sql', import.meta.url));
    await pool.query(fs.readFileSync(remindersPath, 'utf8'));
    const acceptancePath = fileURLToPath(new URL('../../migrations/007_acceptance_notifications.sql', import.meta.url));
    await pool.query(fs.readFileSync(acceptancePath, 'utf8'));
}

export async function checkDatabase(): Promise<void> {
    await pool.query('SELECT 1');
}

export async function closeDatabase(): Promise<void> {
    await pool.end();
}

export class BookingConflict extends Error {}

export async function createNewSession(session: SessionDataInsert): Promise<SessionDataGet> {
    const client = await pool.connect();
    try {
        await client.query('BEGIN ISOLATION LEVEL READ COMMITTED');
        // All service instances lock the same students in a stable order.
        // The second request checks for overlaps only after the first commits.
        for (const studentId of [session.user_a, session.user_b].sort((a, b) => a - b)) {
            await client.query('SELECT pg_advisory_xact_lock($1::bigint)', [studentId]);
        }
        const values = [session.user_a, session.user_b, session.start_at];
        const conflict = await client.query(SELECT_BOOKING_CONFLICT, [...values, SESSION_DURATION_MINUTES]);
        if (conflict.rows.length) throw new BookingConflict('One or both students already have an appointment at this time');
        const result = await client.query(INSERT_NEW_SESSION, values);
        if (!result.rows[0]) throw new Error('Failed to insert appointment');
        await client.query(INSERT_APPOINTMENT_INVITATION, [result.rows[0].id, session.user_b]);
        await client.query('COMMIT');
        return result.rows[0];
    } catch (error) {
        await client.query('ROLLBACK');
        throw error;
    } finally {
        client.release();
    }
}

export async function getSessionById(sessionId : UUID): Promise<SessionDataGet | null> {
    await cancelExpiredPending();
    try {
        const response = await pool.query(SELECT_SESSION_BY_ID, [sessionId]);
        console.log(`Session id ${sessionId}:`, JSON.stringify(response.rows));

        if(response.rows.length == 0) {
            return null;
        }

        const session : SessionDataGet = response.rows[0];
        return session;
    }
    catch (error) {
        console.error('Database Query error: ', error);
        throw error;
    }
}

export async function getAllSessionsBelongsToUserId(userId: StudentId): Promise<SessionDataGet[]> {
    await cancelExpiredPending();
    try {
        const response  = await pool.query(SELECT_SESSIONS_BELONG_TO_USER_ID, [userId]);
        console.log(`Sessions belongs_to ${userId}:`, JSON.stringify(response.rows));
        return response.rows || [];
    }
    catch(error) {
        console.error('Database Query error: ', error);
        throw error;
    }
}

export async function updateSessionStatus(
    status: string, sessionId: UUID, userId: StudentId
): Promise<SessionDataGet | null> {
    const result = await pool.query(UPDATE_SESSION_STATUS, [sessionId, status, userId]);
    return result.rows[0] ?? null;
}

export async function getSessionStats(userId: StudentId): Promise<SessionStats> {
    await cancelExpiredPending();
    const result = await pool.query<SessionStats>(SELECT_SESSION_STATS, [userId]);
    return result.rows[0];
}

export async function completeSession(id: UUID, startedAt: Date, endedAt: Date): Promise<SessionDataGet | null> {
    const values = [id, startedAt, endedAt];
    const result = await pool.query(COMPLETE_SESSION, values);
    if (result.rows[0]) return result.rows[0];
    // Identical retries acknowledge the already-recorded result without adding time.
    const retry = await pool.query(SELECT_COMPLETION_RETRY, values);
    return retry.rows[0] ?? null;
}

export async function cancelExpiredPending(): Promise<void> {
    await pool.query(CANCEL_EXPIRED_PENDING);
}

export async function claimPendingNotifications(sessionId?: UUID): Promise<AppointmentNotification[]> {
    await pool.query(ENQUEUE_DUE_REMINDERS);
    const result = await pool.query<AppointmentNotification>(CLAIM_PENDING_NOTIFICATIONS, [sessionId ?? null]);
    return result.rows;
}

export async function markNotificationDelivered(notification: AppointmentNotification): Promise<void> {
    await pool.query(MARK_NOTIFICATION_DELIVERED,
        [notification.session_id, notification.user_id, notification.type, notification.claim_id]);
}

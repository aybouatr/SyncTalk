import { Pool } from 'pg'
import fs from 'fs'
import path from 'path'
import { UUID } from 'crypto';
import { SessionDataInsert, SessionDataGet } from '../utils/types';
import { 
    INSERT_NEW_SESSION ,
    SELECT_SESSION_BY_ID,
    SELECT_SESSIONS_BELONG_TO_USER_ID,
    UPDATE_SESSION_STATUS
} from './queries' 


const pool = new Pool({
    user: 'sched',
    database: 'scheduling',
    password: 'dbpass',
    port: 5432,
    host: 'localhost',
    max: 20,
    idleTimeoutMillis: 10000,
    connectionTimeoutMillis: 2000,
});

async function runMigration() {
    try {
        const migrationPath = path.join(import.meta.dirname, '../migrations', 'init.sql');
        const migratinQuery = fs.readFileSync(migrationPath, 'utf8');

        await pool.query(migratinQuery);
        console.log('query executed seccussfull');

    } catch(error) {
        console.log('error: ', error);
    } finally {
        pool.end();
        console.log('connection closed');
    }
}

export async function createNewSession(Session: SessionDataInsert): Promise<SessionDataGet> {
    try {
        const values = [
            Session.user_a,
            Session.user_b,
            Session.start_at,
            Session.status
        ]
        const result = await pool.query(INSERT_NEW_SESSION, values);
        const newSession : SessionDataGet = result.rows[0];
        
        if (!newSession) {
            throw new Error('Failed to insert session: No data returned from database.');
        }

        console.log('Test session created successfully:', newSession.id);
        return newSession;
    } 
    catch (error) {
      console.error('Failed to insert session:', error);
      throw error;
    }
}

export async function getSessionById(sessionId : UUID): Promise<SessionDataGet | null> {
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

export async function getAllSessionsBelongsToUserId(userId: UUID): Promise<SessionDataGet[]> {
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

export async function updateSessionStatus(status : string, sessionId : UUID): Promise<SessionDataGet> {
    try {
        const values = [sessionId, status]
        const result = await pool.query(UPDATE_SESSION_STATUS, values);

        const updatedSession : SessionDataGet = result.rows[0];
        if (!updatedSession) {
            throw new Error(`Session with ID ${sessionId} not found.`);
        } 

        console.log('status updated');
        return updatedSession;
    }
    catch(error) {
        console.error('failed to update status: ', error);
        throw error;
    }
}

runMigration();








// ---------------------------------------------------------------------------------------------------- tests------------|
// runMigration();                                                                                                       |
// createNewSession(NewSEssion);-----------------------------------------------------------------------------------------|  

// async function generateFakeSessions() {

//     const maxSessions = 10;

//     for (let i = 0; i < maxSessions; i++) {
//         const NewSEssion : NewSessionData = {
//             user_a : randomUUID(),
//             user_b : randomUUID(),
//             start_at : new Date('2026-10-06T00:00:00Z'),
//             status : 'pending'
//         }

//         await createNewSession(NewSEssion);
//     }
// }

// async function getAllSessions()
// {
//     const query = `
//         SELECT * FROM scheduled_sessions;
//     `;

//     try {
//        const result = await pool.query(query);
//        return result.rows;
//     } catch (err) {
//         console.error('error: ', err);
//     }
// }

// (async () => {
//     const rows = await getAllSessions();
//     console.log('rows is:', rows);
// })();


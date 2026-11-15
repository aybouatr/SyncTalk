import { UUID } from 'crypto';

// Student IDs come from Profile; appointment IDs remain UUIDs.
export type StudentId = number;
export const SESSION_DURATION_MINUTES = 7;

// Supplied by the authenticated gateway, never accepted directly from browsers.
export interface GatewayIdentity {
    id: StudentId;
    authId: string;
    email: string;
    role: string;
}

export interface SessionDataInsert {
    user_a : StudentId,
    user_b : StudentId,
    start_at : Date
};

export interface SessionDataGet extends SessionDataInsert {
    id : UUID,
    status : string,
    duration_minutes : number,
    actual_started_at : Date | null,
    actual_ended_at : Date | null,
    speaking_seconds : number,
    created_at : Date
}

declare global {
  namespace Express {
    interface Request {
      user?: GatewayIdentity
    }
  }
}
export interface SessionStats {
    totalSessions: number;
    upcoming: number;
    pending: number;
    completed: number;
    cancelled: number;
    missed: number;
    totalSpeakingMinutes: number;
}

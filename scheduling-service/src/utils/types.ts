import { UUID } from 'crypto';

export interface SessionDataInsert {
    user_a : UUID,
    user_b : UUID,
    start_at : Date,
    status : string,
    created_at : Date
};

export interface SessionDataGet extends SessionDataInsert {
    id : UUID
}

declare global {
  namespace Express {
    interface Request {
      user?: { id: string }
    }
  }
}
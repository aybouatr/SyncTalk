
import type {partnerDTO} from './partnerDTO';

export type sessionsDTO = {
  	id: number;
    user_a: number;
    user_b: number;
    start_at: string; // ISO date string from JSON
    status: string;
    created_at: string; // ISO date string from JSON
    partner: partnerDTO;
};

export type sessionsStatsDTO = {
	totalSessions: number;
	upcoming: number;
	pending: number;
	completed: number;
	cancelled: number;
	missed: number;
	totalSpeakingMinutes: number;
};
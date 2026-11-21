
import type {partnerDTO} from './partnerDTO';

export type sessionsDTO = {
  	id: string;
    user_a: number;
    user_b: number;
    start_at: string;
    status: string;
    created_at: string;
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
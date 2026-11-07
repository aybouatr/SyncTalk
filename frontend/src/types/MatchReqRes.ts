export type MatchResponseDTO = {
    status: 'waiting' | 'matched';
};

export type MatchRequestDTO = {
    student_id: number;
    target_language: string;
    level_rank: number;
    interests: string[];
    recent_partner_ids: number[];
};
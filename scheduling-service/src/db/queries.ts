export const INSERT_NEW_SESSION = `
    INSERT INTO scheduled_sessions (
      user_a, 
      user_b, 
      start_at, 
      status
    ) 
    VALUES ($1, $2, $3, 'pending')
    RETURNING *;
  `

export const SELECT_SESSION_BY_ID = `
    SELECT * FROM scheduled_sessions WHERE id = $1;
`

export const SELECT_SESSIONS_BELONG_TO_USER_ID = `
    SELECT * FROM scheduled_sessions
    WHERE user_a = $1 OR user_b = $1
    ORDER BY start_at ASC, id ASC;
`

// Check permissions and current state in the same atomic UPDATE.
export const UPDATE_SESSION_STATUS = `
    UPDATE scheduled_sessions
    SET status = $2
    WHERE id = $1
      AND (
        (status = 'pending' AND start_at > CURRENT_TIMESTAMP AND user_b = $3 AND $2 IN ('confirmed', 'declined'))
        OR (status IN ('pending', 'confirmed') AND $3 IN (user_a, user_b) AND $2 = 'cancelled')
      )
    RETURNING *;
`

export const SELECT_BOOKING_CONFLICT = `
    SELECT 1 FROM scheduled_sessions
    WHERE status IN ('pending', 'confirmed', 'started')
      AND (user_a IN ($1, $2) OR user_b IN ($1, $2))
      AND start_at < $3::timestamptz + $4::integer * interval '1 minute'
      AND start_at + duration_minutes * interval '1 minute' > $3::timestamptz
    LIMIT 1;
`;

export const SELECT_SESSION_STATS = `
    SELECT
        COUNT(*)::int AS "totalSessions",
        COUNT(*) FILTER (WHERE status = 'confirmed' AND start_at > CURRENT_TIMESTAMP)::int AS upcoming,
        COUNT(*) FILTER (WHERE status = 'pending')::int AS pending,
        COUNT(*) FILTER (WHERE status = 'completed')::int AS completed,
        COUNT(*) FILTER (WHERE status = 'cancelled')::int AS cancelled,
        COUNT(*) FILTER (WHERE status = 'missed')::int AS missed,
        COALESCE(ROUND(SUM(speaking_seconds) FILTER (WHERE status = 'completed') / 60.0, 2), 0)::float8 AS "totalSpeakingMinutes"
    FROM scheduled_sessions
    WHERE user_a = $1 OR user_b = $1;
`;

// Only trusted call telemetry may complete a session; browser PATCH cannot do it.
export const COMPLETE_SESSION = `
    UPDATE scheduled_sessions
    SET status = 'completed', actual_started_at = $2, actual_ended_at = $3,
        speaking_seconds = FLOOR(EXTRACT(EPOCH FROM $3::timestamptz - $2::timestamptz))::int
    WHERE id = $1 AND status IN ('confirmed', 'started')
    RETURNING *;
`;

export const SELECT_COMPLETION_RETRY = `
    SELECT * FROM scheduled_sessions
    WHERE id = $1 AND status = 'completed'
      AND actual_started_at = $2 AND actual_ended_at = $3;
`;

export const CANCEL_EXPIRED_PENDING = `
    UPDATE scheduled_sessions SET status = 'cancelled'
    WHERE status = 'pending' AND start_at <= CURRENT_TIMESTAMP;
`;

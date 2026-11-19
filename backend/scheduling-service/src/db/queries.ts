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

// Check permissions and state atomically; allow a five-minute grace period.
export const UPDATE_SESSION_STATUS = `
    WITH changed AS (
    UPDATE scheduled_sessions
    SET status = $2
    WHERE id = $1
      AND (
        (status = 'pending' AND start_at + interval '5 minutes' > CURRENT_TIMESTAMP AND user_b = $3 AND $2 IN ('confirmed', 'declined'))
        OR (status IN ('pending', 'confirmed') AND $3 IN (user_a, user_b) AND $2 = 'cancelled')
      )
    RETURNING *
    ), status_notification AS (
        INSERT INTO scheduled_session_notifications (session_id, user_id, type)
        SELECT id, user_a,
               CASE WHEN status = 'confirmed' THEN 'scheduledPracticeAccepted'
                    ELSE 'scheduledPracticeDeclined' END
        FROM changed WHERE status IN ('confirmed', 'declined')
        ON CONFLICT (session_id, user_id, type) DO NOTHING
    )
    SELECT * FROM changed;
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
    WHERE status = 'pending' AND start_at + interval '5 minutes' <= CURRENT_TIMESTAMP;
`;

export const ENQUEUE_DUE_REMINDERS = `
    INSERT INTO scheduled_session_notifications (session_id, user_id, type)
    SELECT s.id, participant.user_id, 'sessionReminder'
    FROM scheduled_sessions s
    CROSS JOIN LATERAL (VALUES (s.user_a), (s.user_b)) AS participant(user_id)
    WHERE s.status = 'confirmed'
      AND s.start_at > CURRENT_TIMESTAMP
      AND s.start_at <= CURRENT_TIMESTAMP + interval '5 minutes'
    ON CONFLICT (session_id, user_id, type) DO NOTHING;
`;

// Claim each recipient atomically across workers; retry after a crash or failure.
export const CLAIM_PENDING_NOTIFICATIONS = `
    WITH due AS (
        SELECT r.session_id, r.user_id, r.type, s.start_at,
               CASE WHEN r.user_id = s.user_a THEN s.user_b ELSE s.user_a END AS partner_id
        FROM scheduled_session_notifications r
        JOIN scheduled_sessions s ON s.id = r.session_id
        WHERE r.delivered_at IS NULL AND r.retry_at <= CURRENT_TIMESTAMP
          AND ($1::uuid IS NULL OR r.session_id = $1)
          AND (
            (r.type = 'partnerWannaSchedulePractice' AND s.status = 'pending'
             AND s.start_at + interval '5 minutes' > CURRENT_TIMESTAMP)
            OR
            (r.type = 'sessionReminder' AND s.status = 'confirmed'
             AND s.start_at > CURRENT_TIMESTAMP
             AND s.start_at <= CURRENT_TIMESTAMP + interval '5 minutes')
            OR
            (((r.type = 'scheduledPracticeAccepted' AND s.status = 'confirmed')
              OR (r.type = 'scheduledPracticeDeclined' AND s.status = 'declined'))
             AND s.start_at + s.duration_minutes * interval '1 minute' > CURRENT_TIMESTAMP)
          )
        ORDER BY s.start_at, r.session_id, r.user_id
        LIMIT 20
        FOR UPDATE OF r SKIP LOCKED
    )
    UPDATE scheduled_session_notifications r
    SET claim_id = gen_random_uuid(), retry_at = CURRENT_TIMESTAMP + interval '60 seconds'
    FROM due
    WHERE r.session_id = due.session_id AND r.user_id = due.user_id AND r.type = due.type
    RETURNING r.session_id, r.user_id, r.type, r.claim_id, due.start_at, due.partner_id;
`;

export const MARK_NOTIFICATION_DELIVERED = `
    UPDATE scheduled_session_notifications
    SET delivered_at = CURRENT_TIMESTAMP
    WHERE session_id = $1 AND user_id = $2 AND type = $3 AND claim_id = $4;
`;

// Written in the same transaction as the appointment, before COMMIT.
export const INSERT_APPOINTMENT_INVITATION = `
    INSERT INTO scheduled_session_notifications (session_id, user_id, type)
    VALUES ($1, $2, 'partnerWannaSchedulePractice');
`;

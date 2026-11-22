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
    UPDATE scheduled_sessions
    SET status = $2
    WHERE id = $1
      AND (
        (status = 'pending' AND start_at + interval '5 minutes' > CURRENT_TIMESTAMP AND user_b = $3 AND $2 IN ('confirmed', 'declined'))
        OR (status = 'pending' AND user_a = $3 AND $2 = 'cancelled')
        OR (status = 'confirmed' AND $3 IN (user_a, user_b) AND $2 = 'cancelled')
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
        COUNT(*) FILTER (WHERE status = 'confirmed')::int AS upcoming,
        COUNT(*) FILTER (WHERE status = 'pending')::int AS pending,
        COUNT(*) FILTER (WHERE status = 'completed')::int AS completed,
        COUNT(*) FILTER (WHERE status = 'cancelled')::int AS cancelled,
        COUNT(*) FILTER (WHERE status = 'missed')::int AS missed,
        COALESCE(ROUND(SUM(speaking_seconds) FILTER (WHERE status = 'completed') / 60.0, 2), 0)::float8 AS "totalSpeakingMinutes"
    FROM scheduled_sessions
    WHERE user_a = $1 OR user_b = $1;
`;

export const START_SESSION = `
    UPDATE scheduled_sessions
    SET status = 'started', actual_started_at = statement_timestamp()
    WHERE id = $1
      AND status IN ('confirmed', 'started')
      AND actual_started_at IS NULL
      AND statement_timestamp() >= start_at - interval '5 seconds'
      AND statement_timestamp() < start_at + interval '5 minutes'
    RETURNING *;
`;

// Only trusted call telemetry may complete a session; browser PATCH cannot do it.
export const COMPLETE_SESSION = `
    UPDATE scheduled_sessions
    SET status = 'completed',
        actual_ended_at = statement_timestamp(),
        speaking_seconds = FLOOR(EXTRACT(EPOCH FROM statement_timestamp() - actual_started_at))::int
    WHERE id = $1
      AND status = 'started'
      AND statement_timestamp() > actual_started_at
      AND statement_timestamp() <= actual_started_at + interval '24 hours'
    RETURNING *;
`;

export const EXPIRE_APPOINTMENTS = `
    UPDATE scheduled_sessions
    SET status = CASE WHEN status = 'pending' THEN 'cancelled' ELSE 'missed' END
    WHERE status IN ('pending', 'confirmed')
      AND start_at <= CURRENT_TIMESTAMP - interval '5 minutes';
`;

const SLOT_NOT_ENDED = `s.start_at + s.duration_minutes * interval '1 minute' > CURRENT_TIMESTAMP`;

// Notification's unique key also covers simultaneous requests from different workers.
export const SELECT_DUE_NOTIFICATIONS = `
    SELECT s.id AS session_id, participant.user_id, event.type, s.start_at, s.duration_minutes,
           NULLIF(concat_ws(' ', NULLIF(btrim(profile."FirstName"), ''),
                                  NULLIF(btrim(profile."Last Name"), '')), '') AS partner_name
    FROM scheduled_sessions s
    CROSS JOIN LATERAL (VALUES (s.user_a, s.user_b), (s.user_b, s.user_a))
        AS participant(user_id, partner_id)
    LEFT JOIN student partner ON partner.id = participant.partner_id
    LEFT JOIN person profile ON profile.id = partner."FK_person"
    CROSS JOIN LATERAL (VALUES
        ('partnerWannaSchedulePractice', s.status = 'pending'
            AND participant.user_id = s.user_b
            AND s.start_at + interval '5 minutes' > CURRENT_TIMESTAMP),
        ('scheduledPracticeAccepted', s.status = 'confirmed'
            AND participant.user_id = s.user_a AND ${SLOT_NOT_ENDED}),
        ('scheduledPracticeDeclined', s.status = 'declined'
            AND participant.user_id = s.user_a AND ${SLOT_NOT_ENDED}),
        ('partnerCancledPractice', s.status = 'cancelled'
            AND s.id = $1::uuid AND participant.partner_id = $2::bigint),
        ('sessionReminder', s.status = 'confirmed'
            AND s.start_at > CURRENT_TIMESTAMP
            AND s.start_at <= CURRENT_TIMESTAMP + interval '5 minutes'),
        ('sessionReady', s.status = 'confirmed'
            AND s.start_at <= CURRENT_TIMESTAMP + interval '5 seconds'
            AND s.start_at > CURRENT_TIMESTAMP - interval '5 minutes'),
        ('sessionMissed', s.status = 'missed')
    ) AS event(type, is_due)
    WHERE ($1::uuid IS NULL OR s.id = $1)
      AND event.is_due
      AND NOT EXISTS (
          SELECT 1 FROM notification n
          WHERE n.session_id = s.id AND n.userid = participant.user_id AND n.type = event.type
      )
    ORDER BY (event.type = 'sessionReady') DESC, s.start_at, s.id, participant.user_id, event.type
    LIMIT 20;
`;

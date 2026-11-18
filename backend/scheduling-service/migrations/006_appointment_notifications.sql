BEGIN;

-- Track invitation and reminder delivery separately for each recipient.
CREATE TABLE IF NOT EXISTS scheduled_session_notifications (
    session_id UUID NOT NULL REFERENCES scheduled_sessions(id) ON DELETE CASCADE,
    user_id BIGINT NOT NULL,
    type TEXT NOT NULL CHECK (type IN ('partnerWannaSchedulePractice', 'sessionReminder')),
    delivered_at TIMESTAMPTZ,
    retry_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    claim_id UUID,
    PRIMARY KEY (session_id, user_id, type)
);

CREATE INDEX IF NOT EXISTS scheduled_session_notifications_retry_idx
    ON scheduled_session_notifications (retry_at) WHERE delivered_at IS NULL;

COMMIT;

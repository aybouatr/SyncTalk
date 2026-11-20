BEGIN;

ALTER TABLE scheduled_session_notifications
    DROP CONSTRAINT IF EXISTS scheduled_session_notifications_type_check;
ALTER TABLE scheduled_session_notifications
    ADD CONSTRAINT scheduled_session_notifications_type_check
    CHECK (type IN ('partnerWannaSchedulePractice', 'sessionReminder',
                   'scheduledPracticeAccepted', 'scheduledPracticeDeclined'));

COMMIT;

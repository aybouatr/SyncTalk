import type { UUID } from 'node:crypto';
import type { AppointmentNotification } from '../utils/types';
import { getDueNotifications } from '../db/db';

function appointmentMessage(notification: AppointmentNotification) {
    const startAt = notification.start_at.toISOString();
    const startTime = notification.start_at.getTime();
    const slotEnd = startTime + notification.duration_minutes * 60_000;
    const partner = `Student ${notification.partner_id}`;
    switch (notification.type) {
        case 'partnerWannaSchedulePractice':
            return {
                expiresAt: startTime + 5 * 60_000,
                title: 'Practice invitation',
                description: `${partner} invited you to practise at ${startAt} (UTC).`,
            };
        case 'scheduledPracticeAccepted':
            return {
                expiresAt: slotEnd,
                title: 'Practice invitation accepted',
                description: `${partner} accepted your practice session at ${startAt} (UTC).`,
            };
        case 'scheduledPracticeDeclined':
            return {
                expiresAt: slotEnd,
                title: 'Practice invitation declined',
                description: `${partner} declined your practice session at ${startAt} (UTC).`,
            };
        case 'sessionReminder':
            return {
                expiresAt: startTime,
                title: 'Practice session reminder',
                description: `Your practice session with student ${notification.partner_id} starts at ${startAt} (UTC).`,
            };
        case 'sessionReady':
            return {
                expiresAt: slotEnd,
                title: 'Practice call ready',
                description: `You can call student ${notification.partner_id} from ${startAt} (UTC).`,
                enable_at: startAt,
            };
    }
}

export async function sendAppointmentNotifications(sessionId?: UUID): Promise<void> {
    const serviceUrl = process.env.NOTIFICATION_SERVICE_URL;
    if (!serviceUrl) return;

    const url = new URL('/notifications', serviceUrl);
    const notifications = await getDueNotifications(sessionId);
    await Promise.all(notifications.map(async notification => {
        try {
            const { expiresAt, ...message } = appointmentMessage(notification);
            if (expiresAt <= Date.now()) return;
            const response = await fetch(url, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    user_id: notification.user_id,
                    session_id: notification.session_id,
                    type: notification.type,
                    ...message,
                    created_at: new Date().toISOString(),
                    callerId: notification.partner_id,
                }),
                signal: AbortSignal.timeout(8000),
                redirect: 'error',
            });
            await response.body?.cancel();
            if (!response.ok) {
                throw new Error(`Notification returned HTTP ${response.status}`);
            }
        } catch (error) {
            console.error(`Appointment notification for ${notification.session_id}, student ${notification.user_id} failed:`, error);
        }
    }));
}

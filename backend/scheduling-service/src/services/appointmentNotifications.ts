import type { UUID } from 'node:crypto';
import type { AppointmentNotification, StudentId } from '../utils/types';
import { getDueNotifications } from '../db/db';

const appointmentTime = new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'UTC',
    timeZoneName: 'short',
});

function appointmentMessage(notification: AppointmentNotification) {
    const startAt = appointmentTime.format(notification.start_at);
    const startTime = notification.start_at.getTime();
    const graceEnd = startTime + 5 * 60_000;
    const slotEnd = startTime + notification.duration_minutes * 60_000;
    const partner = notification.partner_name ?? 'your partner';
    switch (notification.type) {
        case 'partnerWannaSchedulePractice':
            return {
                expiresAt: graceEnd,
                title: 'Practice invitation',
                description: `You have a practice invitation from ${partner} for ${startAt}.`,
            };
        case 'scheduledPracticeAccepted':
            return {
                expiresAt: slotEnd,
                title: 'Practice invitation accepted',
                description: `Your practice session for ${startAt} was accepted by ${partner}.`,
            };
        case 'scheduledPracticeDeclined':
            return {
                expiresAt: slotEnd,
                title: 'Practice invitation declined',
                description: `Your practice session for ${startAt} was declined by ${partner}.`,
            };
        case 'partnerCancledPractice':
            return {
                title: 'Practice session cancelled',
                description: `Your practice session for ${startAt} was cancelled by ${partner}.`,
            };
        case 'sessionMissed':
            return {
                title: 'Practice session missed',
                description: `Your practice session with ${partner} for ${startAt} was marked as missed.`,
            };
        case 'sessionReminder':
            return {
                expiresAt: startTime,
                title: 'Practice session reminder',
                description: `Your practice session with ${partner} starts on ${startAt}.`,
            };
        case 'sessionReady':
            return {
                expiresAt: graceEnd,
                title: 'Practice call ready',
                description: `Your call with ${partner} is scheduled for ${startAt}.`,
                enable_at: notification.start_at.toISOString(),
            };
    }
}

async function postAppointmentNotifications(url: URL, notifications: AppointmentNotification[]): Promise<void> {
    await Promise.all(notifications.map(async notification => {
        try {
            const { expiresAt, ...message } = appointmentMessage(notification);
            if (expiresAt !== undefined && expiresAt <= Date.now()) return;
            const response = await fetch(url, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    user_id: notification.user_id,
                    session_id: notification.session_id,
                    type: notification.type,
                    ...message,
                    created_at: new Date().toISOString(),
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

export async function sendAppointmentNotifications(sessionId?: UUID, cancelledBy?: StudentId): Promise<void> {
    const serviceUrl = process.env.NOTIFICATION_SERVICE_URL;
    if (!serviceUrl) return;
    const notifications = await getDueNotifications(sessionId, cancelledBy);
    await postAppointmentNotifications(new URL('/notifications', serviceUrl), notifications);
}

import type { UUID } from 'node:crypto';
import { SESSION_DURATION_MINUTES } from '../utils/types';
import { claimPendingNotifications, markNotificationDelivered } from '../db/db';

export async function sendAppointmentNotifications(sessionId?: UUID): Promise<void> {
    const serviceUrl = process.env.NOTIFICATION_SERVICE_URL;
    if (!serviceUrl) return;

    const url = new URL('/notifications', serviceUrl);
    const notifications = await claimPendingNotifications(sessionId);
    await Promise.all(notifications.map(async notification => {
        try {
            const invitation = notification.type === 'partnerWannaSchedulePractice';
            const accepted = notification.type === 'scheduledPracticeAccepted';
            const declined = notification.type === 'scheduledPracticeDeclined';
            
            const graceMinutes = invitation ? 5 : (accepted || declined) ? SESSION_DURATION_MINUTES : 0;
            const deadline = notification.start_at.getTime() + graceMinutes * 60 * 1000;
            if (deadline <= Date.now()) return;
            const response = await fetch(url, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    user_id: notification.user_id,
                    type: notification.type,
                    title: invitation ? 'Practice invitation'
                        : accepted ? 'Practice invitation accepted'
                        : declined ? 'Practice invitation declined' : 'Practice session reminder',
                    description: invitation
                        ? `Student ${notification.partner_id} invited you to practise at ${notification.start_at.toISOString()} (UTC).`
                        : (accepted || declined)
                        ? `Student ${notification.partner_id} ${accepted ? 'accepted' : 'declined'} your practice session at ${notification.start_at.toISOString()} (UTC).`
                        : `Your practice session with student ${notification.partner_id} starts at ${notification.start_at.toISOString()} (UTC).`,
                    created_at: new Date().toISOString(),
                    callerId: notification.partner_id,
                }),
                signal: AbortSignal.timeout(8000),
                redirect: 'error',
            });
            // Notification persists even when Presence reports zero online sockets.
            if (!response.ok) {
                await response.body?.cancel();
                throw new Error(`Notification returned HTTP ${response.status}`);
            }
            await response.body?.cancel();
            await markNotificationDelivered(notification);
        } catch (error) {
            console.error(`Appointment notification for ${notification.session_id}, student ${notification.user_id} failed; will retry:`, error);
        }
    }));
}

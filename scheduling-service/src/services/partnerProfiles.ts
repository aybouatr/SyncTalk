import type { SessionDataGet, StudentId } from '../utils/types';

export class ProfileLookupError extends Error {
    constructor(message: string, public readonly status: number = 502) { super(message); }
}

// This matches the frontend appointment mock, with numeric student IDs.
export interface AppointmentPartner {
    id: number;
    userName: string | null;
    nationality: string | null;
    pathToProfileImage: string | null;
    is_online: boolean | null;
    nativeLanguage: string | null;
    targetLanguage: string | null;
    languageLevel: string | null;
    mutualRating: number | null;
    preferredTopicsToDiscuss: string | null;
    interest: number;
}

function normalizeProfile(value: unknown, id: StudentId): AppointmentPartner {
    if (!value || typeof value !== 'object') throw new ProfileLookupError('Invalid partner profile response');
    const data = value as Record<string, unknown>;
    const profileId = data.userId ?? data.id;
    const nationality = data.nationality ?? data.nationnality ?? data.Nationnality;
    const text = (v: unknown) => typeof v === 'string' || v === null;
    if (profileId !== id || !(typeof data.is_online === 'boolean' || data.is_online === null) ||
        !(data.mutualRating === null || (typeof data.mutualRating === 'number' && Number.isFinite(data.mutualRating))) ||
        !Number.isSafeInteger(data.interest) ||
        ![data.userName,nationality,data.pathToProfileImage,data.nativeLanguage,
            data.targetLanguage,data.languageLevel,data.preferredTopicsToDiscuss].every(text)) {
        throw new ProfileLookupError('Invalid partner profile response');
    }
    return {
        id, userName: data.userName as string | null, nationality: nationality as string | null,
        pathToProfileImage: data.pathToProfileImage as string | null,
        is_online: data.is_online, nativeLanguage: data.nativeLanguage as string | null,
        targetLanguage: data.targetLanguage as string | null, languageLevel: data.languageLevel as string | null,
        mutualRating: data.mutualRating, preferredTopicsToDiscuss: data.preferredTopicsToDiscuss as string | null,
        interest: data.interest as number,
    };
}

export async function appointmentsWithPartners(
    sessions: SessionDataGet[], caller: StudentId
): Promise<(SessionDataGet & { partner: AppointmentPartner })[]> {
    if (!sessions.length) return [];
    const serviceUrl = process.env.PROFILE_SERVICE_URL;
    if (!serviceUrl) throw new ProfileLookupError('Partner profile service is not configured', 503);
    const secret = process.env.SCHEDULING_PROFILE_TOKEN;
    if (!secret?.trim()) throw new ProfileLookupError('Scheduling profile access is not configured', 503);
    const profiles = new Map<StudentId, AppointmentPartner>();
    for (const session of sessions) {
        const partnerId = session.user_a === caller ? session.user_b : session.user_a;
        if (profiles.has(partnerId)) continue;
        try {
            const url = new URL(`/internal/partners/${partnerId}`, serviceUrl);
            const response = await fetch(url, {
                headers: { authorization: `Bearer ${secret}` },
                signal: AbortSignal.timeout(3000), redirect: 'error',
            });
            if (response.status === 401 || response.status === 403) {
                throw new ProfileLookupError('Profile service rejected Scheduling credentials');
            }
            if (response.status === 204 || response.status === 404) {
                throw new ProfileLookupError('Partner profile unavailable');
            }
            if (!response.ok) throw new ProfileLookupError('Partner profile service failed');
            profiles.set(partnerId, normalizeProfile(await response.json(), partnerId));
        } catch (error) {
            if (error instanceof ProfileLookupError) throw error;
            throw new ProfileLookupError('Partner profile service could not be reached');
        }
    }
    return sessions.map(session => ({ ...session,
        partner: profiles.get(session.user_a === caller ? session.user_b : session.user_a)!,
    }));
}

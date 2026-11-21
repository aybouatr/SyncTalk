import type { SessionDataGet, StudentId, GatewayIdentity } from '../utils/types';

export class ProfileLookupError extends Error {
    constructor(message: string, public readonly status: number = 502) { super(message); }
}

// This matches the frontend appointment mock, with numeric student IDs.
export interface AppointmentPartner {
    userId: number;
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
        userId: id, userName: data.userName as string | null, nationality: nationality as string | null,
        pathToProfileImage: data.pathToProfileImage as string | null,
        is_online: data.is_online, nativeLanguage: data.nativeLanguage as string | null,
        targetLanguage: data.targetLanguage as string | null, languageLevel: data.languageLevel as string | null,
        mutualRating: data.mutualRating, preferredTopicsToDiscuss: data.preferredTopicsToDiscuss as string | null,
        interest: data.interest as number,
    };
}

export async function getPartnerProfile(
    partnerId: StudentId, caller: GatewayIdentity
): Promise<AppointmentPartner> {
    const serviceUrl = process.env.PROFILE_SERVICE_URL;
    if (!serviceUrl) throw new ProfileLookupError('Partner profile service is not configured', 503);
    try {
        const url = new URL('/api/GetPartnerById', serviceUrl);
        url.searchParams.set('partnerId', String(partnerId));
        const response = await fetch(url, {
            headers: {
                'x-user-id': String(caller.id),
                'x-user-auth-id': caller.authId,
                'x-user-email': caller.email,
                'x-user-role': caller.role,
            },
            signal: AbortSignal.timeout(3000), redirect: 'error',
        });
        if (response.status === 204) throw new ProfileLookupError('Only previously matched partners can be scheduled', 403);
        if (response.status === 401 || response.status === 403) {
            throw new ProfileLookupError('Profile access denied', response.status);
        }
        if (response.status === 404) throw new ProfileLookupError('Partner profile does not exist', 404);
        if (!response.ok) throw new ProfileLookupError('Partner profile service failed');
        return normalizeProfile(await response.json(), partnerId);
    } catch (error) {
        if (error instanceof ProfileLookupError) throw error;
        throw new ProfileLookupError('Partner profile service could not be reached');
    }
}

export async function appointmentsWithPartners(
    sessions: SessionDataGet[], caller: GatewayIdentity
): Promise<(SessionDataGet & { partner: AppointmentPartner })[]> {
    const profiles = new Map<StudentId, AppointmentPartner>();
    for (const session of sessions) {
        const partnerId = session.user_a === caller.id ? session.user_b : session.user_a;
        if (!profiles.has(partnerId)) profiles.set(partnerId, await getPartnerProfile(partnerId, caller));
    }
    return sessions.map(session => ({ ...session,
        partner: profiles.get(session.user_a === caller.id ? session.user_b : session.user_a)!,
    }));
}

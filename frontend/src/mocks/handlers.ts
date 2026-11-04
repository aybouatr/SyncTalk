import { http, HttpResponse } from 'msw';
import type { UpdateProfileRequest, UserProfile } from '../types/user';

let currentPassword = 'oldpassword123'; // Mocked current password

// A collection of three users with their info
let profiles: UserProfile[] = [
  {
    id: 1,
    username: 'OualidK',
    joinDate: '2026-01-15T00:00:00Z',
    interest: 42,
    firstName: 'Oualid',
    lastName: 'Khiar',
    dateOfBirth: '2000-05-12T00:00:00Z',
    nativeLanguage: 'French',
    levelTargetLanguage: 'B2',
    targetLanguage: 'Spanish',
    nationality: 'Moroccan',
    phoneNumber: '+212600000000',
    email: 'oualid.khiar@example.com',
    pathToProfileImage: '/profile.png',
    preferredTopicsToDiscuss: 'Technology, Travel, Culture',
    numberOfCallsInteracted: 4,
    numberOfHours: 16.4,
  },
  {
    id: 2,
    username: 'SofiaL',
    joinDate: '2026-02-10T00:00:00Z',
    interest: 42,
    firstName: 'Sofia',
    lastName: 'Larsson',
    dateOfBirth: '1998-09-21T00:00:00Z',
    nativeLanguage: 'French',
    levelTargetLanguage: 'B2',
    targetLanguage: 'German',
    nationality: 'French',
    phoneNumber: '+33600000000',
    email: 'sofia.larsson@example.com',
    pathToProfileImage: '/profile.png',
    preferredTopicsToDiscuss: 'philosophical ideas, traveling, the future of AI, and so on...',
    numberOfCallsInteracted: 8,
    numberOfHours: 24.5,
  },
  {
    id: 3,
    username: 'HiroshiT',
    joinDate: '2026-03-05T00:00:00Z',
    interest: 20,
    firstName: 'Hiroshi',
    lastName: 'Tanaka',
    dateOfBirth: '1995-11-04T00:00:00Z',
    nativeLanguage: 'Japanese',
    levelTargetLanguage: 'C1',
    targetLanguage: 'English',
    nationality: 'Japanese',
    phoneNumber: '+819000000000',
    email: 'hiroshi.tanaka@example.com',
    pathToProfileImage: '/profile.png',
    preferredTopicsToDiscuss: 'culinary traditions, anime history, photography techniques, and gaming.',
    numberOfCallsInteracted: 12,
    numberOfHours: 42.0,
  },
];

const LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];

// "  hello " -> "hello", "" -> null (like `string?` in C#)
const clean = (value: unknown): string | null =>
  typeof value === 'string' && value.trim() !== '' ? value.trim() : null;

const fail = (message: string, status = 422) =>
  HttpResponse.json({ message }, { status });

export const handlers = [
  // Fetch user profile by ID (e.g., /api/users/profile?id=2) or fallback to ID 1
  http.get('/api/users/profile', ({ request }) => {
    const url = new URL(request.url);
    const idParam = url.searchParams.get('id');
    const userId = idParam ? parseInt(idParam, 10) : 1;

    const foundProfile = profiles.find((p) => p.id === userId);

    if (!foundProfile) {
      return HttpResponse.json({ message: 'User profile not found.' }, { status: 404 });
    }

    return HttpResponse.json(foundProfile);
  }),

  // Update profile using PATCH (updates the currently logged-in user, default id: 1)
  http.patch('/api/users/profile', async ({ request }) => {
    const MOCK_ACCESS_TOKEN = "mock-userprofile-token-123";
    const authorization = request.headers.get("Authorization");

    if (!authorization || !authorization.startsWith("Bearer ")) {
        return HttpResponse.json({ message: "Access token is missing." }, { status: 401 });
    }

    const accessToken = authorization.split(" ")[1];
    if (accessToken !== MOCK_ACCESS_TOKEN) {
        return HttpResponse.json({ message: "Invalid or expired access token." }, { status: 401 });
    }

    const body = (await request.json().catch(() => null)) as UpdateProfileRequest | null;

    if (!body || typeof body !== 'object') {
      return fail('Invalid request body.', 400);
    }

    // Target default profile (id: 1) for updates
    const profileIndex = profiles.findIndex((p) => p.id === 1);
    if (profileIndex === -1) {
      return fail('Profile not found.', 404);
    }

    const updates: Partial<UserProfile> = {};
    const textFields = [
      'firstName',
      'lastName',
      'nativeLanguage',
      'targetLanguage',
      'levelTargetLanguage',
      'nationality',
      'phoneNumber',
      'preferredTopicsToDiscuss',
    ] as const;

    for (const key of textFields) {
      if (key in body) updates[key] = clean(body[key]);
    }

    if ('dateOfBirth' in body) updates.dateOfBirth = clean(body.dateOfBirth);
    if ('interest' in body) updates.interest = body.interest as number;

    if ('pathToProfileImage' in body) {
      const path = clean(body.pathToProfileImage);
      if (!path) return fail('Profile image path cannot be empty.');
      updates.pathToProfileImage = path;
    }

    if ((updates.firstName?.length ?? 0) > 50 || (updates.lastName?.length ?? 0) > 50) {
      return fail('Names must be 50 characters or fewer.');
    }

    if (updates.dateOfBirth) {
      const date = new Date(updates.dateOfBirth);
      if (Number.isNaN(date.getTime()) || date > new Date()) {
        return fail('Date of birth must be a valid date in the past.');
      }
    }

    if (updates.levelTargetLanguage && !LEVELS.includes(updates.levelTargetLanguage)) {
      return fail('Level must be one of A1, A2, B1, B2, C1, C2.');
    }

    if (updates.phoneNumber && !/^\+?[0-9\s-]{6,20}$/.test(updates.phoneNumber)) {
      return fail('Phone number is not valid.');
    }

    if (
      updates.interest !== undefined &&
      (!Number.isSafeInteger(updates.interest) || updates.interest < 0)
    ) {
      return fail('Interest must be a whole number of 0 or more.');
    }

    profiles[profileIndex] = { ...profiles[profileIndex], ...updates };
    return HttpResponse.json(profiles[profileIndex]);
  }),

  // Change password using PUT
  http.put('/api/users/password', async ({ request }) => {
    const MOCK_ACCESS_TOKEN = "mock-userprofile-token-123";
    const authorization = request.headers.get("Authorization");

    if (!authorization || !authorization.startsWith("Bearer ")) {
        return HttpResponse.json({ message: "Access token is missing." }, { status: 401 });
    }

    const accessToken = authorization.split(" ")[1];
    if (accessToken !== MOCK_ACCESS_TOKEN) {
        return HttpResponse.json({ message: "Invalid or expired access token." }, { status: 401 });
    }

    const body = (await request.json().catch(() => null)) as {
      oldPassword?: string;
      newPassword?: string;
    } | null;

    if (!body?.oldPassword || !body?.newPassword) {
      return HttpResponse.json({ message: 'Old and new password are required.' }, { status: 400 });
    }

    if (body.oldPassword !== currentPassword) {
      return HttpResponse.json({ message: 'Old password is incorrect.' }, { status: 400 });
    }

    if (body.newPassword.length < 8) {
      return HttpResponse.json({ message: 'New password must be at least 8 characters.' }, { status: 422 });
    }

    if (body.newPassword === body.oldPassword) {
      return HttpResponse.json({ message: 'New password must be different from the old one.' }, { status: 422 });
    }

    currentPassword = body.newPassword;
    return HttpResponse.json({ message: 'Password updated successfully.' });
  }),
];
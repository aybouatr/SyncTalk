import { http, HttpResponse, delay } from "msw";
import type { RegisterData } from "../types/register";
import type { LoginCredentials } from "../types/auth";
import type { Language } from "../types/language";



// Fake "languages" table
const languages: Language[] = [
  { code: "en", name: "English", flag: "🇬🇧" },
  { code: "fr", name: "French", flag: "🇫🇷" },
  { code: "es", name: "Spanish", flag: "🇪🇸" },
  { code: "de", name: "German", flag: "🇩🇪" },
  { code: "it", name: "Italian", flag: "🇮🇹" },
  { code: "pt", name: "Portuguese", flag: "🇵🇹" },
  { code: "ar", name: "Arabic", flag: "🇸🇦" },
  { code: "tr", name: "Turkish", flag: "🇹🇷" },
  { code: "ru", name: "Russian", flag: "🇷🇺" },
  { code: "zh", name: "Chinese", flag: "🇨🇳" },
  { code: "ja", name: "Japanese", flag: "🇯🇵" },
  { code: "ko", name: "Korean", flag: "🇰🇷" },
];

// joinDate is set by the server, never sent by the frontend
type StoredUser = RegisterData & { joinDate: string };

// Fake "database": lives until the page reloads.
// The demo account lets you test login without registering first.
const users: StoredUser[] = [
  {
    username: "demo", email: "demo@synctalk.io", password: "password123",
    firstName: "Demo", lastName: "User", nickname: "", sex: "male",
    dateOfBirth: "2000-01-01T00:00:00.000Z", nationality: "MA", phoneNumber: "",
    pathToProfileImage: "", interests: ["gym"], preferredTopicsToDiscuss: "Travel, Technology",
    nativeLanguage: "ar", targetLanguage: "en", levelTargetLanguage: "intermediate",
    joinDate: "2026-10-15T17:26:27.715Z",
  },
];

const MIN_AGE = 18;
const PHONE_REGEX = /^\+[1-9]\d{7,14}$/; // E.164, what react-phone-number-input produces

function ageFrom(dateOfBirth: Date) {
  const today = new Date();
  const age = today.getUTCFullYear() - dateOfBirth.getUTCFullYear();
  const hadBirthday =
    today.getUTCMonth() > dateOfBirth.getUTCMonth() ||
    (today.getUTCMonth() === dateOfBirth.getUTCMonth() && today.getUTCDate() >= dateOfBirth.getUTCDate());
  return hadBirthday ? age : age - 1;
}

const SEXES: RegisterData["sex"][] = ["female", "male"];
const LEVELS = ["beginner", "intermediate", "advanced"];

const REQUIRED_FIELDS: (keyof RegisterData)[] = [
  "username", "email", "password", "firstName", "lastName", "sex", "dateOfBirth", "nationality",
  "nativeLanguage", "targetLanguage", "levelTargetLanguage",
];

export const handlers = [
  http.get("/api/languages", async () => {
    await delay(400);
    return HttpResponse.json(languages);
  }),

  http.post("/api/register", async ({ request }) => {
    const body = (await request.json()) as RegisterData;
    await delay(500);

    const missing = REQUIRED_FIELDS.filter((field) => !body[field]);
    if (!body.interests?.length) missing.push("interests");
    if (!body.preferredTopicsToDiscuss?.trim()) missing.push("preferredTopicsToDiscuss");
    if (missing.length > 0) {
      return HttpResponse.json({ message: `Missing fields: ${missing.join(", ")}` }, { status: 400 });
    }

    const dateOfBirth = new Date(body.dateOfBirth);
    if (Number.isNaN(dateOfBirth.getTime())) {
      return HttpResponse.json({ message: "dateOfBirth must be an ISO date." }, { status: 400 });
    }
    if (ageFrom(dateOfBirth) < MIN_AGE) {
      return HttpResponse.json({ message: `You must be at least ${MIN_AGE} years old.` }, { status: 400 });
    }

    // Optional, but must be a full international number when given
    if (body.phoneNumber && !PHONE_REGEX.test(body.phoneNumber)) {
      return HttpResponse.json({ message: "Phone number must look like +212612345678." }, { status: 400 });
    }

    if (body.preferredTopicsToDiscuss.length > 150) {
      return HttpResponse.json({ message: "Topics must be 150 characters or less." }, { status: 400 });
    }

    if (!LEVELS.includes(body.levelTargetLanguage)) {
      return HttpResponse.json({ message: "levelTargetLanguage must be beginner, intermediate or advanced." }, { status: 400 });
    }

    const isKnownLanguage = (code: string) => languages.some((language) => language.code === code);
    if (!isKnownLanguage(body.nativeLanguage) || !isKnownLanguage(body.targetLanguage)) {
      return HttpResponse.json({ message: "Unknown language." }, { status: 400 });
    }

    if (body.nativeLanguage === body.targetLanguage) {
      return HttpResponse.json({ message: "Native and target language must be different." }, { status: 400 });
    }

    if (!SEXES.includes(body.sex)) {
      return HttpResponse.json({ message: 'Sex must be "female" or "male".' }, { status: 400 });
    }

    if (users.some((user) => user.email === body.email)) {
      return HttpResponse.json({ message: "This email is already registered." }, { status: 409 });
    }
    if (users.some((user) => user.username === body.username)) {
      return HttpResponse.json({ message: "This username is already taken." }, { status: 409 });
    }

    const stored: StoredUser = { ...body, joinDate: new Date().toISOString() };
    users.push(stored);
    const { password: _password, ...user } = stored;
    console.log("[MSW] register:", user);
    return HttpResponse.json({ id: users.length, ...user }, { status: 201 });
  }),
  http.post("/api/login", async ({ request }) => {
    const { email, password } = (await request.json()) as LoginCredentials;
    await delay(500);

    if (!email || !password) {
      return HttpResponse.json({ message: "Enter your email and password." }, { status: 400 });
    }

    const index = users.findIndex((user) => user.email === email && user.password === password);
    if (index === -1) {
      return HttpResponse.json({ message: "Wrong email or password." }, { status: 401 });
    }

    const { username, firstName, lastName } = users[index];
    console.log("[MSW] login:", email);
    return HttpResponse.json({ id: index + 1, username, email, firstName, lastName });
  }),
];
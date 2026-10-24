# Google authentication

Google ID tokens are validated once in the Business layer with the configured
Google OAuth Client ID as their audience. The verifier checks Google's signature,
issuer and expiry; the application requires a verified email and a nonempty Google
subject (`sub`). Login identifies linked accounts by `google_subject`, rather than
automatically trusting an email match. This follows
[Google's backend verification guidance](https://developers.google.com/identity/gsi/web/guides/verify-google-id-token).

## Configuration and existing databases

Set `Google:ClientId` in `AuthService.Api/appsettings.json`, or set the environment
variable `Google__ClientId`. Use the Client ID from the same Google OAuth client
that your frontend uses, ending in `.apps.googleusercontent.com`. This is a public
Client ID, not a client secret and not the application's `Jwt:Audience`.

The supplied Client ID is configured in `appsettings.json` and as Compose's
default. Compose reads the optional host environment variable `GOOGLE_CLIENT_ID`
and passes it to Auth as `Google__ClientId`; a nonempty override replaces the
default. If Google configuration is explicitly cleared, Google endpoints return
`503` for otherwise valid requests. Email/password authentication stays available.

The migration adds a nullable `google_subject` column and a unique index to
`auth_db.auth_student`. Existing accounts remain unlinked; no passwords or
profiles are changed. Run from the repository root against an existing stack:

```bash
docker compose -f BackEnd/docker-compose.yml exec -T postgres \
  psql -U postgres -d auth_db -v ON_ERROR_STOP=1 \
  < BackEnd/Auth-Service/database/auth-google.sql
```

Fresh databases load it through `auth.sql`. After updating the code or
configuration, rebuild the Auth container:

```bash
docker compose -f BackEnd/docker-compose.yml up -d --build --no-deps auth-service
```

## Login and account linking

Send a Google Identity Services **ID token**, not a Google access token or your
application access token:

```http
POST /api/auth/LoginWithGoogle
Content-Type: application/json

{ "token": "GOOGLE_ID_TOKEN" }
```

The `200` response always includes `isNewUser`, `requiresAccountLink`, `email`,
`name`, `accessToken`, and `refreshToken`.

- A linked, completed account receives the application's access and refresh
  tokens. Both flags are false. Refresh and logout use the existing endpoints.
- A new Google user, or a pending Google signup, receives `isNewUser: true`
  and null tokens. Show the profile form and complete Google registration below.
- An existing email/password account receives `requiresAccountLink: true`
  and null tokens. Sign in with that account's email and password first, then
  call `POST /api/auth/LinkGoogle` with its application Bearer access token and
  `{ "token": "GOOGLE_ID_TOKEN" }`. Successful linking returns `204`. Its Google
  email must match the existing account, and completed registration is required.
  The same Google identity cannot be assigned to another account. Linking the
  same identity again is safe; replacing an already linked identity returns `409`.

After linking, call `LoginWithGoogle` again. Future logins use the Google subject,
so a later change to the Google email does not select another local account.

## Complete a new Google signup

```http
POST /api/auth/RegisterWithGoogle
Content-Type: application/json

{
  "token": "GOOGLE_ID_TOKEN",
  "firstName": "Sara",
  "lastName": "Student",
  "dateOfBirth": "2000-01-01",
  "nativeLanguage": "English",
  "targetLanguage": "French",
  "levelTargetLanguage": "Intermediate",
  "nationality": "France",
  "phoneNumber": "+212600000001",
  "interest": 1,
  "pathToProfileImage": "",
  "preferredTopicsToDiscuss": "Languages"
}
```

Email and Google subject come exclusively from the revalidated ID token. No
Google password is requested. The existing non-null `password_hash` column gets
a hash of an undisclosed random secret, so the Google-only account cannot use a
password supplied in this form to log in.

Auth saves a pending identity, calls UserManagement's protected profile endpoint,
and then completes registration. A successful response is `201` with the Auth
account `id` and `profileId`. Call `LoginWithGoogle` afterward to obtain tokens.

If profile creation is unavailable or completion is uncertain, retry with the
same Google account and profile data. Pending accounts receive no application
tokens, and existing profiles are reused. Obtain a fresh Google ID token if the
previous one expired. A completed account or an email already owned by an
unlinked password account returns `409` instead of overwriting that account.

Missing/blank/oversized token input returns `400`; invalid tokens return `401`;
Google verification outages return `503`. The Google ID token itself is never
stored in the database.

## Keeping the source after cloning

A clone includes committed files from the selected branch. Uncommitted changes,
untracked files, and source stored only inside a Docker image are not included.
Commit and push the restored controller, Business and Data code, Google DTOs,
configuration, SQL migration, Compose changes, this guide, and the test sources
together. Clone or pull that branch on the other machine before building.

The Auth Dockerfile copies the source into the image. There is no source bind
mount, so editing the checkout does not update an already running container;
rebuild it with the command above after changing the source.

## Verification

From `BackEnd/`, with PostgreSQL available (default `localhost:5433`):

```bash
dotnet build BackEnd.sln --artifacts-path /tmp/google-auth-build
dotnet build tests/GoogleAuthTestHost --artifacts-path /tmp/google-auth-build
python3 tests/google_auth_integration.py --artifacts /tmp/google-auth-build
```

The test host alone preloads temporary fixture public keys into the Google SDK's
certificate cache, then runs the actual API and Google verifier. The production
API has no fixture-key configuration or validation bypass. Tests use disposable
databases and cover wrong signatures/audiences/issuers, expired tokens, unverified
emails, account linking, full Google signup, refresh rotation, concurrent requests,
and recovery after profile outages or uncertain completion.

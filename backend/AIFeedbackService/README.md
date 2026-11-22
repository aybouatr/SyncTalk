# AI Feedback: streaming API

The service validates recorded audio, streams Gemini feedback, and saves the
completed response through User Management.

## Endpoints

| Purpose | Frontend URL through Nginx | Direct backend URL |
| --- | --- | --- |
| Streaming feedback | `POST /api/v1/ai-feedback/stream` | `POST /api/v1/feedback/stream` |
| Service health | — | `GET /health` |

The frontend already uses the streaming URL through `fetchWithRefresh()`.
Nginx authenticates the request, supplies `X-Auth-User-Id` and `X-User-Id`, allows
uploads up to 25 MB, and disables response buffering for streaming.

## Request and validation

Send `multipart/form-data` with a file field named `audio` and the header
`X-Target-Language`, for example `English`. Let the browser set the multipart
`Content-Type` and boundary.

After applying its per-user rate limit, the backend calls `aiAudioValidator.py`.
It makes a Gemini preflight request to check for intelligible human speech, an
understandable message, and whether the target language is predominant. The check
requires a short verbatim excerpt of audible speech as evidence. Occasional words
in another language are allowed, as are learner grammar mistakes, accents,
hesitation, and background noise when the message remains understandable.

Empty recordings, silence, noise alone, fully or mostly unintelligible audio,
random unrelated words, meaningless repetition, and speech mainly in another
language return HTTP `422` with a JSON `detail` before streaming starts. Brief
meaningful phrases and lists with clear intent are accepted; there is no minimum
word count. Rejected audio is not saved. These audio judgments are model-based,
so the preflight is not a guarantee of transcription or classification accuracy.
Valid audio uses two Gemini requests: the preflight, then the feedback stream.

The feedback request also receives the target language. Its prompt limits assessment
and written feedback to that language. Other-language words do not affect scores or
receive corrections. The transcript preserves all spoken languages, and corrected
text leaves other-language portions unchanged.

## Streaming response

A successful response uses `Content-Type: application/x-ndjson`. Each line is one
JSON message with a `type` field:

| Message type | Meaning |
| --- | --- |
| `delta` | The `text` field contains a fragment of Gemini's JSON output. |
| `done` | Gemini has finished generating the response. |
| `error` | Generation failed; `detail` contains the error message. |

Accumulate `delta.text` fragments and parse the complete feedback after generation
finishes. Network reads can split a line or contain several lines, so buffer
incomplete lines. Do not call `response.json()` on a successful streaming response.

The feedback contains `transcript`, `pronunciation`, `grammar`, and `emotion`;
see `app/schemas.py`. Some fields can be null. The backend does not validate the
complete generated JSON after streaming, so the frontend still needs to handle
invalid or incomplete output.

After sending `done`, the backend calls `saveFeedack.py` to save the complete text
using `PUT /api/Feedback/{studentId}` on User Management. The student ID comes from
`X-User-Id`. Save failures are logged without sending another stream message.
`done` confirms generation finished; it does not confirm database persistence.

A generation error sends an `error` chunk without `done` or a save. Once streaming
starts, the HTTP status cannot change; check stream messages as well as the initial
HTTP status.

| Failure before streaming | Response |
| --- | --- |
| Missing API key | HTTP `424` with JSON `detail` |
| Missing audio or target language | HTTP `422` with JSON `detail` |
| Missing or blank `X-Auth-User-Id` | HTTP `422` with `detail: "X-Auth-User-Id is required."` |
| Rate limit exceeded | HTTP `429` with JSON `detail` and `Retry-After` |
| Audio rejected by preflight | HTTP `422` with an explanation in JSON `detail` |
| Gemini API error or invalid structured preflight result | HTTP `424` with the generic AI service message |

The API uses `424 Failed Dependency` for handled AI dependency failures and `422`
for rejected audio. These responses retain the JSON `detail` consumed by the frontend.
Using 4xx statuses does not suppress browser network errors or frontend console logs.
Unexpected unhandled exceptions and gateway failures can still produce 5xx responses.

## Files

| File | Responsibility |
| --- | --- |
| `app/main.py` | Health route, rate limit, preflight, streaming messages, and save call. |
| `app/aiAudioValidator.py` | Structured Gemini preflight and audio rejection messages. |
| `app/ai.py` | Feedback prompt and Gemini response streaming. |
| `app/schemas.py` | Feedback structure supplied to Gemini and health response model. |
| `app/saveFeedack.py` | Send completed feedback to User Management. |
| `app/rate_limit.py` | In-memory per-user request limit. |
| `app/config.py` | Load Gemini and User Management settings. |

## Configuration and deployment

Set `GEMINI_API_KEY` in the service's `.env`. `GEMINI_MODEL` defaults to
`gemini-3.1-pro-preview` for both audio validation and streamed feedback;
`USER_MANAGEMENT_URL` defaults to `http://user-profile-service:8080`.
The Pro preview model supports audio input and structured JSON output and requires
paid Gemini API access. See the [model documentation](https://ai.google.dev/gemini-api/docs/models/gemini-3.1-pro-preview)
and [pricing](https://ai.google.dev/gemini-api/docs/pricing/).
Validation uses the model's default temperature. Model selection alone does not
guarantee better speech assessments or resolve the gateway's 120-second timeout.
Recreate the service after changing its environment configuration; existing `.env`
files override the default model in code.

From the repository root, rebuild the service and gateway to apply code and
Nginx configuration changes:

```bash
docker compose --env-file .env -f devops/docker/docker-compose.yml up -d --build speech-feedback-api nginx
```

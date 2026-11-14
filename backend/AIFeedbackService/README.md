# AI Speech Feedback API

Upload original audio to Gemini and receive structured pronunciation, grammar,
and vocal-tone feedback.

## Run

From `backend/AIFeedbackService`:

```bash
cp .env.example .env
# Set GEMINI_API_KEY in .env.
python -m pip install -r requirements.txt
python -m uvicorn app.main:app --host 0.0.0.0 --port 8010
```

`GEMINI_API_KEY` is required for feedback. `GEMINI_MODEL` defaults to
`gemini-2.5-flash`. Settings load from the environment or `.env` on the first
feedback request; restart the service after changing them.

Open http://localhost:8010/docs to upload a file, or use:

```bash
curl -X POST http://localhost:8010/api/v1/feedback -F 'audio=@recording.wav;type=audio/wav'
```

`GET /health` returns `{"status":"ok"}` without calling Gemini.
The main Docker Compose file includes `speech-feedback-api` on the shared
backend network. It loads `backend/AIFeedbackService/.env` and exposes port
`8010` on localhost for direct checks. From the repository root:

```bash
docker compose -f devops/docker/docker-compose.yml up -d --build speech-feedback-api
curl http://localhost:8010/health
```

The health endpoint works without an API key. Audio analysis requires
`GEMINI_API_KEY` in the service's `.env`.

Nginx forwards authenticated `POST /api/v1/ai-feedback` requests to the AI
service's `POST /api/v1/feedback` endpoint. The upload field remains `audio`.
The gateway allows uploads up to 25 MB and waits up to 120 seconds between
reads from the AI service. Compose waits for the AI health check before
starting Nginx. Rebuild the Nginx image to apply gateway configuration changes.

## Code

```text
app/
  main.py     HTTP endpoints and response metadata
  ai.py       Prompt, Gemini call, and API key errors
  config.py   API key and model settings
  schemas.py  Structured response models
```

The synchronous endpoint runs in FastAPI's worker thread pool. It reads the
upload, sends the original bytes and MIME type to Gemini, validates the result,
and adds a UUID request ID plus processing duration. The upload and SDK client
are closed after use.

## Tests

From `backend/AIFeedbackService`:

```bash
python -m pip install -r requirements-dev.txt
python -m pytest tests -q
```

Tests mock Gemini and cover multipart uploads, structured multilingual responses,
health checks, and missing or rejected API keys without making paid API calls.

## Responses

Successful requests retain the existing HTTP 200 JSON structure, including
nullable values and empty issue lists:

```json
{
  "request_id": "f2c87626-ef19-48db-b6f4-1d9a9e81ccf7",
  "transcript": "Yesterday I go to the university.",
  "pronunciation": {"score": 76, "summary": "Generally understandable.", "issues": []},
  "grammar": {
    "score": 70,
    "corrected_text": "Yesterday I went to the university.",
    "issues": [{"original": "Yesterday I go", "corrected": "Yesterday I went", "explanation": "Use simple past for a completed action yesterday."}]
  },
  "emotion": {"primary": "neutral", "confidence": 0.81, "explanation": "Relatively stable pacing and energy."},
  "processing": {"duration_ms": 1830, "model": "gemini-2.5-flash"}
}
```

Only two errors have custom handling:

| Condition | HTTP status | JSON |
| --- | --- | --- |
| Missing, empty, or whitespace-only key | 503 | `{"detail":"api_key_not_found"}` |
| Gemini rejects access (401/403) or reports an `API_KEY_*` reason | 502 | `{"detail":"api_key_is_not_working"}` |

Gemini can report an invalid key as HTTP 400 with an `API_KEY_INVALID` reason;
see [Google's error format](https://ai.google.dev/gemini-api/docs/generate-content/api-errors).
Other provider failures and invalid model output use the framework's default
500 response. Missing uploads use FastAPI's default request validation.
There are no custom MIME, empty-upload, size-limit, or timeout checks;
`MAX_AUDIO_SIZE_MB` and `REQUEST_TIMEOUT_SECONDS` are no longer used.

# AI Speech Feedback API (V1)

A backend-only proof of concept for uploading a recording through FastAPI Swagger UI and receiving structured feedback from Gemini. Gemini receives the original audio, not a transcript-only pronunciation workflow. The transcript is returned only as context.

Imported from `origin/feature/ai_feedback` at commit `479ff64c69c0de3c256cc3e8922d507d2e5251a5`.
Run the commands below from this service's folder:

```bash
cd backend/AIFeedbackService
```

## Architecture

```text
Audio File
  ↓
FastAPI Swagger /docs
  ↓
POST /api/v1/feedback
  ↓
API Layer
  ↓
FeedbackService
  ↓
GeminiService
  ↓
Gemini (original audio + structured-output prompt)
  ↓
Structured Pydantic Result
  ↓
JSON Response
```

`FeedbackService` takes ordinary bytes and MIME metadata, not `UploadFile`, so a future streaming/WebRTC transport can reuse the domain logic without changing it.

## Project layout

```text
app/
  api/feedback.py             HTTP upload endpoint
  core/config.py              environment configuration
  prompts/feedback_prompt.py  Gemini coaching instructions
  schemas/feedback.py         typed request/result models
  services/feedback_service.py business use case
  services/gemini_service.py  Google GenAI SDK adapter
  main.py
tests/
Dockerfile
docker-compose.yml
```

## Requirements and configuration

Create your local configuration from the example and supply a Gemini API key:

```bash
cp .env.example .env
```

| Variable | Default | Description |
| --- | --- | --- |
| `GEMINI_API_KEY` | none | Required only when an analysis request is made. Keep it server-side. |
| `GEMINI_MODEL` | `gemini-2.5-flash` | Audio-capable Gemini model name. |
| `MAX_AUDIO_SIZE_MB` | `20` | Maximum accepted upload size. |
| `REQUEST_TIMEOUT_SECONDS` | `60` | Timeout for one Gemini analysis request. |

The service uses the current official `google-genai` SDK. It sends audio as an SDK `Part` with its original MIME type and requests JSON constrained to the Pydantic schema. Supported V1 upload MIME types are `audio/wav`, `audio/x-wav`, `audio/mpeg`, `audio/webm`, `audio/ogg`, and `audio/mp4`.

## Run with Docker Compose

```bash
docker compose up --build
```

Then open [http://localhost:8010/docs](http://localhost:8010/docs). In **POST /api/v1/feedback**, click **Try it out**, select an audio file in the `audio` field, and click **Execute**. The structured response appears in Swagger.

Health is available at [http://localhost:8010/health](http://localhost:8010/health) and does not call Gemini.

Example response (scores are broad model assessments, not acoustic measurements):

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

## How to test

To run directly on your machine without Docker, install the requirements and start Uvicorn
from this service's folder (with `.env` configured as above):

```bash
python -m pip install -r requirements.txt
python -m uvicorn app.main:app --host 0.0.0.0 --port 8010
```

Both Docker and this local command serve the API on port `8010`.

The automated tests never call Gemini or require `GEMINI_API_KEY`; Gemini is replaced with a fake service.
Run the suite through the same Docker Compose setup used for development:

```bash
docker compose run --build --rm -v "$PWD/tests:/app/tests:ro" speech-feedback-api python -m pytest -q
```

The tests are mounted explicitly because the runtime image only includes the application.
With the requirements installed locally, you can also run `python -m pytest -q` from this folder.

The suite verifies the health endpoint, OpenAPI's Swagger file-upload contract, missing/empty/unsupported/oversized uploads, successful structured feedback with Gemini mocked, and Gemini failure or malformed-response handling.

To manually test the full Gemini integration, set `GEMINI_API_KEY` in `.env`, start the service, then upload a recording through Swagger:

```bash
docker compose up --build
```

Open [http://localhost:8010/docs](http://localhost:8010/docs), expand `POST /api/v1/feedback`, click **Try it out**, choose a supported audio file, and click **Execute**. Confirm that the response includes a transcript, pronunciation, grammar, emotion, and processing fields.

## V1 limits

This is one HTTP service only: no frontend, database, authentication, background queue, WebSocket, WebRTC, or real-time streaming. Gemini feedback is an AI-generated language-learning aid and may be uncertain, especially for noisy audio. Accent variation is not treated as an error; the prompt asks Gemini to raise pronunciation concerns only when it can reasonably identify an intelligibility or delivery issue.

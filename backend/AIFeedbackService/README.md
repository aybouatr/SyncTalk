# AI Feedback: streaming API and frontend integration

The service receives recorded audio and asks Gemini for a transcript,
pronunciation feedback, grammar corrections, and vocal-tone feedback.
It now supports sending Gemini's output as it is generated.

## What changed

- `app/ai.py`: `stream_audio()` uses `generate_content_stream()` and yields
  each non-empty text chunk. The original `analyze_audio()` remains.
- `app/main.py`: a new endpoint sends `delta`, `done`, and `error` messages.
  It checks for a missing API key once before streaming starts.
- `devops/nginx/nginx.conf`: a new authenticated route uses
  `proxy_buffering off` to forward chunks as they arrive.

The frontend has **not changed**. Its current `uploadAudio()` still calls the
original endpoint and receives one complete JSON response.

## Endpoints

| Purpose | Frontend URL through Nginx | Direct backend URL |
| --- | --- | --- |
| Original response | `POST /api/v1/ai-feedback` | `POST /api/v1/feedback` |
| Streaming response | `POST /api/v1/ai-feedback/stream` | `POST /api/v1/feedback/stream` |

Use the gateway URL and the existing `fetchWithRefresh()` helper in the frontend.
The gateway authenticates requests, allows uploads up to 25 MB, and waits up to
120 seconds between reads from the backend.

## Request and connection

Send `multipart/form-data` with one file field named `audio`. Use `FormData` and
let the browser set `Content-Type`, including its multipart boundary.

The audio upload finishes first. Streaming applies to Gemini's response, not to
live microphone input.

```text
Frontend uploads audio → Nginx → FastAPI → Gemini
Frontend receives chunks ← Nginx ← FastAPI ← Gemini
```

There is one frontend HTTP request and one response whose body arrives gradually.
FastAPI's `StreamingResponse` sends each yielded message. A pause between chunks
does not end the response. No WebSocket is needed.

## Response format

The response uses `Content-Type: application/x-ndjson`: one JSON message per
line, with each message ending in `\n`.

### `delta`: a piece of generated text

```json
{"type":"delta","text":"{\"transcript\": "}
{"type":"delta","text":"\"Hello\", "}
```

Each `text` is a fragment of Gemini's **JSON output**, not necessarily a complete
sentence, field, or object. Append these fragments in order. Do not call
`JSON.parse()` on each fragment.

There are two JSON layers: parse each complete message line to access its `text`,
then parse the assembled generated text after `done`.

### `done`: generation ended

```json
{"type":"done"}
```

There is no feedback object in this message. The frontend parses the text it
accumulated from `delta` messages.

The streaming backend currently does **not** validate the complete generated
JSON at the end. `done` means the generator finished without raising an error;
it does not guarantee valid feedback. Handle parsing failures and validate the
expected fields before displaying or saving the result.

### `error`: generation failed

```json
{"type":"error","detail":"AI Service is unavailable right now."}
```

Stop processing, discard partial output, and show an error. The backend does not
send `done` after an error.

| Failure | Response |
| --- | --- |
| Missing, empty, or whitespace-only API key | HTTP `503` or stream error: `AI Service is unavailable right now.` |
| Missing audio field | HTTP `422`, ordinary FastAPI validation response |
| Gemini rejects the key/access | Generic AI service error: `AI Service is unavailable right now.` |
| Other exception during generation | Generic AI service error: `AI Service is unavailable right now.` |
| Connection closes without a terminal message | The frontend must report an interrupted stream |

After HTTP `200` headers are sent, the backend cannot change the status. Check
both `response.ok` and the messages inside the stream.

## Frontend implementation example

When implementing frontend support, add a separate function in
`frontend/src/services/audioUpload.ts`. Keep the original function until the UI
switches to streaming.

The steps are:

1. Upload the audio and check the HTTP status.
2. Read and decode incoming bytes.
3. Buffer incomplete lines and parse complete message lines.
4. Append `delta.text` to the generated JSON string.
5. On `done`, parse the accumulated JSON.
6. Handle `error`, malformed output, and an unexpected disconnect.

One network read can contain half a message or several messages. That is why the
example keeps a `buffer`. `TextDecoder` with `stream: true` also handles characters
whose bytes span multiple reads.

This example returns `unknown`: parsing JSON does not validate its structure.
The caller should validate it before using it as feedback.

```typescript
import { fetchWithRefresh } from './fetchWithRefresh'

export async function uploadAudioStream(
    audioBlob: Blob,
    signal?: AbortSignal,
    
): Promise<unknown> {
    const mimeType = audioBlob.type.split(';')[0]
    const filename = mimeType === 'audio/mp4' ? 'recording.mp4' : 'recording.webm'
    const formData = new FormData()
    formData.append('audio', audioBlob.slice(0, audioBlob.size, mimeType), filename)

    const response = await fetchWithRefresh('/api/v1/ai-feedback/stream', {
        method: 'POST',
        body: formData,
        signal,
    })

    if (!response.ok) {
        const error = await response.json().catch(() => null)
        const detail = typeof error?.detail === 'string'
            ? error.detail
            : `Audio upload failed: ${response.status}`
        throw new Error(detail)
    }
    if (!response.body) throw new Error('Streaming response is unavailable')

    const reader = response.body.getReader()
    const decoder = new TextDecoder()
    let buffer = ''
    let generatedJson = ''

    try {
        while (true) {
            const part = await reader.read()
            if (part.done) throw new Error('Stream ended before completion')

            const text = decoder.decode(part.value, { stream: true })
            buffer += text

            const lines = buffer.split('\n')
            buffer = lines.pop() ?? '' // Keep the unfinished line for the next read.

            for (const line of lines) {
                if (!line.trim()) continue
                const message = JSON.parse(line)

                if (message?.type === 'delta' && typeof message.text === 'string') {
                    generatedJson += message.text
                } else if (message?.type === 'done') {
                    return JSON.parse(generatedJson)
                } else if (message?.type === 'error') {
                    throw new Error(message.detail || 'AI feedback failed')
                } else {
                    throw new Error('Unexpected stream message')
                }
            }
        }
    } finally {
        await reader.cancel().catch(() => {})
        reader.releaseLock()
    }
}
```

`split('\n')` separates the messages. `pop()` removes the last piece and saves
it in `buffer`, because that piece has no ending newline yet. The `for` loop
handles only complete lines. If the read ends with a newline, the saved piece
is simply an empty string.

`part.done` means the network response ended. A message with `type: 'done'` means
the backend finished generation. The example expects that message before the
network response ends. The `finally` block cleans up the reader on success or error.

Do not use `response.json()` for a successful streaming response: its body contains
multiple JSON messages, rather than a single JSON document. Using it for an HTTP
error before streaming, as above, is fine.

## Connecting the function to the UI

- Show a loading state before calling the function and clear it in `finally`.
- Validate the returned value, then display it and call the existing feedback
  save function if needed. Never save partial output after an error.
- Catch errors and display a readable message.
- For cancellation, pass an `AbortController`'s `signal` and call
  `controller.abort()`. Handle that as cancellation rather than a provider error.
  This cancels the browser request; explicit upstream cancellation is not yet
  implemented in the backend.

The example streams the response but displays feedback after `done`. You can keep
showing “Analyzing audio…” while receiving chunks. Displaying individual fields
before completion would require additional handling of incomplete JSON.

The assembled result contains `transcript`, `pronunciation`, `grammar`, and
`emotion`; see `app/schemas.py`. The streaming endpoint adds no `request_id` or
`processing` metadata, unlike the original endpoint.

Some fields can be `null`: transcript, pronunciation/grammar scores, corrected
text, pronunciation issue word/confidence, and emotion confidence. Issue lists
can be empty. Update the current `LastAiFeedback` TypeScript interface and UI to
handle these values when integrating streaming. A TypeScript cast alone does
not validate data at runtime.

## Apply and try the changes

Set `GEMINI_API_KEY` in `backend/AIFeedbackService/.env`, using `.env.example` as a
starting point. `GEMINI_MODEL` defaults to `gemini-2.5-flash`. Settings are cached;
restart the service after changing them.

Rebuild the AI service and Nginx images to apply their changes. From the
repository root:

```bash
docker compose -f devops/docker/docker-compose.yml up -d --build speech-feedback-api nginx
```

The frontend continues using the original endpoint until its code is updated.

For a direct backend check with an actual audio file:

```bash
curl -N http://localhost:8010/api/v1/feedback/stream \
  -F 'audio=@recording.wav;type=audio/wav'
```

`-N` disables curl's output buffering. This direct localhost request bypasses
Nginx authentication. Browser requests should use the authenticated gateway URL.

Check that deltas arrive before `done`, a missing key returns HTTP `503`, provider
failures produce `error`, and the frontend detects a response ending without
`done`. Also verify chunk delivery through Nginx during frontend integration.

These changes do not add rate limiting, final backend JSON validation,
heartbeats, or an application-level generation timeout.

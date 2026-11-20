import type { LastAiFeedback } from './last-AI-Feedback.API'
import { fetchWithRefresh } from './fetchWithRefresh'

// Reads the "transcript" value out of half-finished JSON (null until it starts).
export function extractTranscript(partialJson: string): string | null {
    const match = partialJson.match(/"transcript"\s*:\s*"((?:[^"\\]|\\.)*)/)
    if (!match) return null
    try {
        return JSON.parse(`"${match[1]}"`)
    } catch {
        // The text ends in the middle of an escape such as \u00; drop it.
        return match[1].replace(/\\u?[0-9a-fA-F]{0,3}$|\\$/, '')
    }
}

export async function uploadAudio(
    audioBlob: Blob,
    onDelta?: (partialJson: string) => void,
): Promise<LastAiFeedback> {
    const mimeType = audioBlob.type.split(';')[0]
    const filename = mimeType === 'audio/mp4' ? 'recording.mp4' : 'recording.webm'
    const formData = new FormData()
    // Keep the recorded bytes; omit codec parameters from the uploaded MIME type.
    formData.append('audio', audioBlob.slice(0, audioBlob.size, mimeType), filename)

    const response = await fetchWithRefresh('/api/v1/ai-feedback/stream', {
        method: 'POST',
        body: formData,
    })

    if (!response.ok) {
        const error = await response.json().catch(() => null)
        console.error('Audio upload failed:', response.status, error);
        throw new Error(
            typeof error?.detail === 'string' ? error.detail : `Audio upload failed: ${response.status}`
        )
    }

    if (!response.body) throw new Error('Streaming is not supported')

    const reader = response.body.getReader()
    const decoder = new TextDecoder()
    let buffer = ''
    let text = ''
    let done = false

    // One JSON message per line: { type: 'delta' | 'done' | 'error' }.
    const handleLine = (line: string) => {
        if (!line.trim()) return
        const message = JSON.parse(line)
        if (message.type === 'delta') {
            text += message.text
            onDelta?.(text)
        } else if (message.type === 'error') {
            throw new Error(message.detail ?? 'AI feedback failed')
        } else if (message.type === 'done') {
            done = true
        }
    }

    while (true) {
        const { done: finished, value } = await reader.read()
        if (finished) break
        buffer += decoder.decode(value, { stream: true })
        const lines = buffer.split('\n')
        buffer = lines.pop() ?? '' // keep the incomplete last line
        lines.forEach(handleLine)
    }
    handleLine(buffer)

    if (!done) throw new Error('AI feedback stream ended early')

    return JSON.parse(text) as LastAiFeedback
}

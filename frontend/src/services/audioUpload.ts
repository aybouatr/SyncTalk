import type { LastAiFeedback } from './last-AI-Feedback.API'
import { fetchWithRefresh } from './fetchWithRefresh'

export async function uploadAudio(audioBlob: Blob): Promise<LastAiFeedback> {
    const mimeType = audioBlob.type.split(';')[0]
    const filename = mimeType === 'audio/mp4' ? 'recording.mp4' : 'recording.webm'
    const formData = new FormData()
    // Keep the recorded bytes; omit codec parameters from the uploaded MIME type.
    formData.append('audio', audioBlob.slice(0, audioBlob.size, mimeType), filename)

    const response = await fetchWithRefresh('/api/v1/ai-feedback', {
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

    const feedback: LastAiFeedback = await response.json()

    console.log('Audio upload successful, received feedback:', feedback)

    return feedback;
}

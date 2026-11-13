import type { LastAiFeedback } from './last-AI-Feedback.API'

// export async function uploadAudio(audioBlob: Blob): Promise<LastAiFeedback | null> {
//     const formData = new FormData()
//     formData.append('audio', audioBlob, 'recording.webm')

//     const response = await apiFetch(`/api/v1/ai-feedback`, {
//         method: 'POST',
//         body: formData,
//     })

//     if (!response.ok) {
//         throw new Error(`Upload failed: ${response.status}`)
//     }

//     return response.json() as Promise<LastAiFeedback>
// }

const sleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms))

export async function uploadAudio(audioBlob: Blob): Promise<LastAiFeedback | null> {
    void audioBlob

    await sleep(3000)

    return null
}
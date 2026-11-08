import { getAccessToken } from './authStorage';
import type { LastAiFeedback } from './last-AI-Feedback.API';

export async function uploadAudio(audioBlob: Blob, studentId: number): Promise<LastAiFeedback> {
    const formData = new FormData();
    formData.append('audio', audioBlob, 'recording.webm');

    const response = await fetch(`/api/v1/ai-feedback/${studentId}`, {
        method: 'POST',
        body: formData,
        headers: {
            'Authorization': `Bearer ${getAccessToken()}`,
        },
    });

    if (!response.ok) { 
        throw new Error(`Upload failed: ${response.status}`)
    }

    const data = await response.json();

    return data;

    // si iliass ml ahssan tsayfet li l ai feedback lili
    //  first and than tsayfto l service dyal ayoub bax yhto
    //  f database bax ntaleo l user daghya 
}
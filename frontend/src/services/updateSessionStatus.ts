import { fetchWithRefresh } from "./fetchWithRefresh";

export async function updateSessionStatus(sessionId: string, status: string): Promise<void> {
    const response = await fetchWithRefresh(`/api/appointments/${sessionId}/status`, {
        method: "PATCH",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify({ status }),
    })

    if (!response.ok) {
        throw new Error(`Failed to update session status: ${response.statusText}`);
    }
}
import { fetchWithRefresh } from "./fetchWithRefresh";

export async function deletePartner(partnerId: number): Promise<void> {
    const response = await fetchWithRefresh(`/api/partners/${partnerId}`, {
        method: "DELETE",
    })

    if (!response.ok) {
        throw new Error(`Failed to delete partner: ${response.statusText}`);
    }
}
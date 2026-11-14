import type { MatchRequestDTO, MatchResponseDTO } from '../types/MatchReqRes';
import { fetchWithRefresh } from './fetchWithRefresh';
import { connectToSignalingServer } from './webRtc-exchange';

export async function FindMatchedPartnerToPractice(requestData: MatchRequestDTO): Promise<MatchResponseDTO> {

    await connectToSignalingServer();
    const response = await fetchWithRefresh('/api/matches', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestData),
    });

    if (!response.ok) {
        throw new Error('Network response was not ok');
    }
    const data = await response.json();

    return data;
}

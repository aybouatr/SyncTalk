import type { MatchRequestDTO, MatchResponseDTO } from '../types/MatchReqRes';
import { getAccessToken } from './authStorage';
import { connectToSignalingServer } from './webRtc-exchange';

export async function FindMatchedPartnerToPractice(requestData: MatchRequestDTO): Promise<MatchResponseDTO> {

    const socket = await connectToSignalingServer();
    console.log('websocket connected ', socket);

    const response = await fetch('/api/matches', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${getAccessToken()}`,
        },
        body: JSON.stringify(requestData),
    });

    if (!response.ok) {
        throw new Error('Network response was not ok');
    }
    const data = await response.json();
    console.log('response from /api/matches: ', data);

    return data;
}

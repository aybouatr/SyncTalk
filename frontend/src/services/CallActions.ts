import { fetchWithRefresh } from './fetchWithRefresh'

export async function acceptCallNotification(requesterUserId: number, targetUserId: number, sessionId?: string | null) {
  const response = await fetchWithRefresh('/api/call/accept', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ requesterUserId, targetUserId, sessionId: sessionId ?? undefined }),
  })

  if (!response.ok) {
    const errorData = await response.json()
    throw new Error(errorData.message || 'Failed to accept call')
  }

  const data = await response.json()
  return data.roomId
}

export async function declineCallNotification(requesterUserId: number, targetUserId: number) {
  const response = await fetchWithRefresh('/api/call/decline', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ requesterUserId, targetUserId }),
  })

  if (!response.ok) {
    const errorData = await response.json()
    throw new Error(errorData.message || 'Failed to decline call')
  }

  const data = await response.json()
  return data.messages
}


export const invitePartnerToCall = async (partnerId: number, userId: number, sessionId?: number | string): Promise<{ roomId: string }> => {
    const response = await fetchWithRefresh('/api/call/invite', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            requesterUserId: Number(userId),
            targetUserId: Number(partnerId),
            sessionId,
        }),
    });

    if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to invite partner to call');
    }
    return await response.json();
};

export async function cancelCallInvite(requesterUserId: number, targetUserId: number) {
    const response = await fetchWithRefresh('/api/call/cancel', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            requesterUserId: Number(requesterUserId),
            targetUserId: Number(targetUserId),
        }),
    });

    if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to cancel call');
    }
}

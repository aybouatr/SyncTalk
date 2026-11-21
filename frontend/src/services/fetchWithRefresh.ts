import { getAccessToken, getStoredSession, updateTokens } from './authStorage'
import type { AuthTokens } from '../types/auth'
import { logout } from './logout'

class AuthExpiredError extends Error {}

let refreshPromise: Promise<string> | null = null

function refreshAccessToken(): Promise<string> {
    if (refreshPromise === null) {
        refreshPromise = (async () => {
            const session = getStoredSession()
            if (!session) throw new AuthExpiredError('No session')

            const res = await fetch('/api/auth/refresh', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email: session.email, refreshToken: session.refreshToken }),
            })

            if (res.status === 400 || res.status === 401 || res.status === 403) {
                throw new AuthExpiredError('Refresh token rejected')
            }
            if (!res.ok) throw new Error(`Refresh failed: ${res.status}`)

            const data: AuthTokens = await res.json()
            updateTokens(data)
            return data.accessToken
        })()
            .catch((err) => {
                if (err instanceof AuthExpiredError)
                    logout()
                throw err
            })
            .finally(() => { refreshPromise = null })
    }
    return refreshPromise
}

export async function fetchWithRefresh(input: RequestInfo | URL, init?: RequestInit): Promise<Response> {
    const send = (token: string | null) => {
        const headers = new Headers(init?.headers)
        if (token) headers.set('Authorization', `Bearer ${token}`)
        return fetch(input, { ...init, headers })
    }

    const usedToken = getAccessToken()
    const response = await send(usedToken)
    if (response.status !== 401) 
        return response

    const current = getAccessToken()
    const token = current && current !== usedToken ? current : await refreshAccessToken();

    return send(token)
}

1 
2
3 

import { getAccessToken } from '../services/authStorage'
import { FindMatchedPartnerToPractice } from '../services/matchedPartnerAPI'
import {
    disconnectSignaling,
    setCallHandlers,
    setLocalMediaStream,
    startRecordingLocalStream,
    stopRecordingLocalStream,
} from '../services/webRtc-exchange'
import { uploadAudio } from '../services/audioUpload'
import type { CallEndReason } from '../types/webRtcTypes'
import type { MatchRequestDTO } from '../types/MatchReqRes'
import { queryClient } from '../App'

const CALL_DURATION_MS = 1 * 60 * 1000
const TIMER_DIFFERENCE_MS = 15 * 1000
const TIME_UP_MESSAGE = "Time's up! Thanks for practicing."

const END_MESSAGES: Record<CallEndReason, string> = {
    'peer-left': 'Your partner left the call.',
    'signaling-lost': 'The connection to the server was lost.',
    'connection-failed': 'Could not connect to your partner.',
    'error': 'The call failed. Please try again.',
}

export interface CallContext {
    matchRequest: MatchRequestDTO
    state: {
        deadline: number | null
        callTimer: number | undefined
        leaveTimer: number | undefined
        hasFinished: boolean
        hasLeft: boolean
        mediaStream: MediaStream | null
        startPromise: Promise<void> | null
        releaseMatch: (() => void) | null
    }
    ui: {
        setLocalStream: (s: MediaStream | null) => void
        setEndMessage: (m: string | null) => void
        setIsMatched: (v: boolean) => void
        setCallEndsAt: (t: number | null) => void
        openFeedback: () => void
        onWaitingChange: (waiting: boolean) => void
        onClose: () => void
    }
}

export function createCallContext(matchRequest: MatchRequestDTO, ui: CallContext['ui'],): CallContext {

    return {
        matchRequest,
        ui,
        state: {
            deadline: null,
            callTimer: undefined,
            leaveTimer: undefined,
            hasFinished: false,
            hasLeft: false,
            mediaStream: null,
            startPromise: null,
            releaseMatch: null,
        },
    }
}

function stopStream(stream: MediaStream) {
    stream.getTracks().forEach((track) => track.stop())
}

function sendMatchmakingRequest(path: string, method: string, body?: object) {
    fetch(`/api/${path}`, {
        method,
        headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${getAccessToken()}`,
        },
        body: body && JSON.stringify(body),
    }).catch((error) => console.error('Matchmaking request failed:', error))
}

async function openCamera(): Promise<MediaStream | null> {
    try {
        return await navigator.mediaDevices.getUserMedia({ audio: true, video: true })
    } catch (error) {
        console.error('Could not open the camera and microphone:', error)
        return null
    }
}

<<<<<<< HEAD
async function stopRecordingAndUploadAudio(ui: CallContext['ui']) {
    try {
        const blob = await stopRecordingLocalStream()
        if (!blob || blob.size === 0) throw new Error('No audio recorded')
=======
function stopRecordingAndUploadAudio(ui: CallContext['ui']) {
    return stopRecordingLocalStream()
        .then((blob) => {
            if (!blob || blob.size === 0) throw new Error('No audio recorded')
            return uploadAudio(blob)
        })
        .then((aiFeedback) => {
            queryClient.setQueryData(['lastAiFeedback'], aiFeedback)
            ui.onWaitingChange(false)
            ui.openFeedback()
        })
        .catch((error) => console.error('AI feedback failed:', error))
>>>>>>> 4aa558a (integrated ai-feedback)

        const aiFeedback = await uploadAudio(blob)

        queryClient.setQueryData(['lastAiFeedback'], aiFeedback)
        ui.onWaitingChange(false)
        ui.openFeedback()
    } catch (error) {
        ui.onWaitingChange(false)
        console.error('AI feedback failed:', error)
    }
}

function stopLocalMedia(ctx: CallContext) {
    if (ctx.state.mediaStream) stopStream(ctx.state.mediaStream)
    ctx.state.mediaStream = null
    setLocalMediaStream(null)
    ctx.ui.setLocalStream(null)
}

function finishCall(ctx: CallContext, message: string | null, completed: boolean = false) {
    if (ctx.state.hasFinished) return
    ctx.state.hasFinished = true

    window.clearTimeout(ctx.state.callTimer)

    if (completed) {
        ctx.ui.onWaitingChange(true)
        stopRecordingAndUploadAudio(ctx.ui)
        ctx.ui.onClose()
    } else {
        stopRecordingLocalStream()
    }

    if (message) ctx.ui.setEndMessage(message)
    stopLocalMedia(ctx)

    ctx.state.releaseMatch?.()
    ctx.state.releaseMatch = null
}

export function handleTimeUp(ctx: CallContext) {
    finishCall(ctx, TIME_UP_MESSAGE, true)
    disconnectSignaling()
}

export function handleMatchFound(ctx: CallContext, sessionId: string) {
    ctx.ui.setIsMatched(true)
    ctx.state.releaseMatch = () =>
        sendMatchmakingRequest(`sessions/${sessionId}/end`, 'POST', {
            student_id: ctx.matchRequest.student_id,
        })
}

export function handleConnected(ctx: CallContext) {
    if (ctx.state.deadline !== null || ctx.state.hasFinished) return

    ctx.state.deadline = Date.now() + CALL_DURATION_MS
    ctx.ui.setCallEndsAt(ctx.state.deadline)
    ctx.state.callTimer = window.setTimeout(() => handleTimeUp(ctx), CALL_DURATION_MS)
    startRecordingLocalStream(ctx.state.mediaStream)
}

export function handleCallEnded(ctx: CallContext, reason: CallEndReason) {
    const { deadline } = ctx.state
    const isAlmostOver = deadline !== null && deadline - Date.now() < TIMER_DIFFERENCE_MS

    if (reason === 'peer-left' && isAlmostOver) {
        finishCall(ctx, TIME_UP_MESSAGE, true)
    } else {
        finishCall(ctx, END_MESSAGES[reason] ?? 'The call ended unexpectedly.', false)
    }
}

async function findPartner(ctx: CallContext) {
    const studentId = ctx.matchRequest.student_id
    try {
        ctx.state.releaseMatch = () => sendMatchmakingRequest(`matches/${studentId}`, 'DELETE')
        await FindMatchedPartnerToPractice(ctx.matchRequest)
    } catch (error) {
        console.error('Could not find a partner:', error)
        finishCall(ctx, 'Could not find a partner. Please try again.', false)
    }
}

export async function start(ctx: CallContext) {
    const stream = await openCamera()
    if (!stream) {
        ctx.ui.setEndMessage('Allow your camera and microphone to start a call.')
        return
    }

    if (ctx.state.hasLeft) {
        stopStream(stream)
        return
    }

    ctx.state.mediaStream = stream
    setLocalMediaStream(stream)
    ctx.ui.setLocalStream(stream)

    await findPartner(ctx)
}

export async function leaveCall(ctx: CallContext) {
    ctx.state.hasLeft = true
    await ctx.state.startPromise
    finishCall(ctx, null, false)
    disconnectSignaling()
    setCallHandlers({})
}

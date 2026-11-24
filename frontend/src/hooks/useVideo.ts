import { FindMatchedPartnerToPractice } from '../services/matchedPartnerAPI'
import {
    disconnectSignaling,
    startDirectCall,
    setCallHandlers,
    setLocalMediaStream,
    startRecordingLocalStream,
    stopRecordingLocalStream,
} from '../services/webRtc-exchange'
import { uploadAudio, extractTranscript } from '../services/audioUpload'
import { fetchUser } from '../services/student.Api'
import { STALE_TIME } from '../utils/Stale-Time'
import type { CallEndReason } from '../types/webRtcTypes'
import type { MatchRequestDTO } from '../types/MatchReqRes'
import { queryClient } from '../App'

const CALL_DURATION_MS = 7 * 60 * 1000
const TIMER_DIFFERENCE_MS = 15 * 1000
const TIME_UP_MESSAGE = "Time's up! Thanks for practicing."

const END_MESSAGES: Record<CallEndReason, string> = {
    'peer-left': 'Your partner left the call.',
    'signaling-lost': 'The connection to the server was lost.',
    'connection-failed': 'Could not connect to your partner.',
    'error': 'The call failed. Please try again.',
}

export interface DirectCallParams {
    roomId: string
    partnerId: number
    isInitiator: boolean
}

export interface CallContext {
    matchRequest?: MatchRequestDTO
    direct?: DirectCallParams
    state: {
        deadline: number | null
        callTimer: number | undefined
        leaveTimer: number | undefined
        hasFinished: boolean
        hasLeft: boolean
        mediaStream: MediaStream | null
        startPromise: Promise<void> | null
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

export function createCallContext(
    source: { matchRequest?: MatchRequestDTO; direct?: DirectCallParams },
    ui: CallContext['ui'],
): CallContext {

    return {
        ...source,
        ui,
        state: {
            deadline: null,
            callTimer: undefined,
            leaveTimer: undefined,
            hasFinished: false,
            hasLeft: false,
            mediaStream: null,
            startPromise: null,
        },
    }
}

function stopStream(stream: MediaStream) {
    stream.getTracks().forEach((track) => track.stop())
}

async function openCamera(): Promise<MediaStream | null> {
    try {
        return await navigator.mediaDevices.getUserMedia({ audio: true, video: true })
    } catch (error) {
        return null
    }
}

async function stopRecordingAndUploadAudio(ui: CallContext['ui']) {
    queryClient.setQueryData(['aiFeedbackError'], null)
    try {
        const blob = await stopRecordingLocalStream()
        if (!blob || blob.size === 0) throw new Error('No audio recorded')

        const user = await queryClient.fetchQuery({
            queryKey: ['userProfile'],
            queryFn: fetchUser,
            staleTime: STALE_TIME,
        })

        let opened = false
        const aiFeedback = await uploadAudio(blob, user.targetLanguage, (partialJson) => {
            const transcript = extractTranscript(partialJson)
            if (transcript === null) return
            queryClient.setQueryData(['aiFeedbackStream'], transcript)
            if (!opened) {
                opened = true
                ui.onWaitingChange(false)
                ui.openFeedback()
            }
        })

        queryClient.removeQueries({ queryKey: ['aiFeedbackStream'] })
        queryClient.setQueryData(['lastAiFeedback'], aiFeedback)
        if (!opened) {
            ui.onWaitingChange(false)
            ui.openFeedback()
        }
    } catch (error) {
        queryClient.removeQueries({ queryKey: ['aiFeedbackStream'] })
        queryClient.setQueryData(
            ['aiFeedbackError'],
            error instanceof Error ? error.message : 'AI feedback failed. Please try again later.'
        )
        ui.onWaitingChange(false)
        ui.openFeedback()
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

    if (ctx.direct && ctx.state.deadline !== null) {
        window.setTimeout(() => {
            queryClient.invalidateQueries({ queryKey: ['session'] })
            queryClient.invalidateQueries({ queryKey: ['sessionStats'] })
        }, 2000)
    }

    if (completed) {
        ctx.ui.onWaitingChange(true)
        stopRecordingAndUploadAudio(ctx.ui)
        ctx.ui.onClose()
    } else {
        stopRecordingLocalStream()
    }

    if (message) ctx.ui.setEndMessage(message)
    stopLocalMedia(ctx)
}

export function handleTimeUp(ctx: CallContext) {
    finishCall(ctx, TIME_UP_MESSAGE, true)
    disconnectSignaling()
}

export function handleMatchFound(ctx: CallContext) {
    ctx.ui.setIsMatched(true)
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

async function findPartner(ctx: CallContext, matchRequest: MatchRequestDTO) {
    try {
        await FindMatchedPartnerToPractice(matchRequest)
    } catch (error) {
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

    if (ctx.direct) {
        const { roomId, partnerId, isInitiator } = ctx.direct
        await startDirectCall(roomId, partnerId, isInitiator)
    } else if (ctx.matchRequest) {
        await findPartner(ctx, ctx.matchRequest)
    }
}

export async function leaveCall(ctx: CallContext) {
    ctx.state.hasLeft = true
    await ctx.state.startPromise
    finishCall(ctx, null, false)
    disconnectSignaling()
    setCallHandlers({})
}

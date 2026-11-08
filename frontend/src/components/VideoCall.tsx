import { useEffect, useRef, useState } from 'react'
import { PhoneOff, UserRound } from 'lucide-react'
import { getAccessToken } from '../services/authStorage'
import { FindMatchedPartnerToPractice } from '../services/matchedPartnerAPI'
import { disconnectSignaling, setCallHandlers, setLocalMediaStream } from '../services/webRtc-exchange'
import { startRecordingLocalStream, stopRecordingLocalStream } from '../services/webRtc-exchange'
import type { CallEndReason } from '../types/webRtcTypes'
import type { MatchRequestDTO } from '../types/MatchReqRes'
import { uploadAudio } from '../services/audioUpload'

interface VideoCallProps {
    matchRequest: MatchRequestDTO,
    onClose: () => void
}

interface VideoPanelProps {
    label: string,
    stream: MediaStream | null,
    placeholder: string,
    isLocal?: boolean
}

const CALL_DURATION_MS = 1 * 60 * 1000
const TIMER_DIFFERENCE_MS = 15 * 1000
const TIME_UP_MESSAGE = "Time's up! Thanks for practicing."

const END_MESSAGES: Record<CallEndReason, string> = {
    'peer-left': 'Your partner left the call.',
    'signaling-lost': 'The connection to the server was lost.',
    'connection-failed': 'Could not connect to your partner.',
    'error': 'The call failed. Please try again.',
}

function enableCameraAndMicrophone(): Promise<MediaStream> {
    return navigator.mediaDevices.getUserMedia({ audio: true, video: true })
}

function stopStream(stream: MediaStream) {
    stream.getTracks().forEach((track) => track.stop())
}

function sendMatchmakingRequest(path: string, method: string, body?: object) {
    fetch(`/api/${path}`, {
        method: `${method}`,
        headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${getAccessToken()}`,
        },
        body: body && JSON.stringify(body),
    }).catch((error) => console.error('Matchmaking request failed:', error))
}

function VideoPanel({ label, stream, placeholder, isLocal = false }: VideoPanelProps) {
    const videoRef = useRef<HTMLVideoElement>(null)

    useEffect(() => {
        if (videoRef.current) videoRef.current.srcObject = stream
    }, [stream])

    return (
        <div className="relative aspect-video overflow-hidden rounded-xl bg-slate-900">
            <video
                ref={videoRef}
                autoPlay
                playsInline
                muted={isLocal}
                aria-label={`${label} video`}
                className={`size-full object-cover ${isLocal ? '-scale-x-100' : ''}`}
            />
            {!stream && (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-4 text-center text-sm text-slate-300">
                    <UserRound size={32} aria-hidden="true" />
                    {placeholder}
                </div>
            )}
            <span className="absolute bottom-3 left-3 rounded-md bg-slate-950/70 px-2 py-1 text-xs font-medium text-white">
                {label}
            </span>
        </div>
    )
}

function CallCountdown({ endsAt }: { endsAt: number }) {
    const [now, setNow] = useState(() => Date.now())

    useEffect(() => {
        const interval = window.setInterval(() => setNow(Date.now()), 1000)
        return () => window.clearInterval(interval)
    }, [])

    const secondsLeft = Math.max(0, Math.ceil((endsAt - now) / 1000))
    const seconds = String(secondsLeft % 60).padStart(2, '0')

    return (
        <span
            aria-label="Time left in the call"
            className="rounded-lg bg-indigo-50 px-3 py-1 text-sm font-semibold tabular-nums text-indigo-700"
        >
            {Math.floor(secondsLeft / 60)}:{seconds}
        </span>
    )
}

export default function VideoCall({ matchRequest, onClose }: VideoCallProps) {
    const [localStream, setLocalStream] = useState<MediaStream | null>(null)
    const [remoteStream, setRemoteStream] = useState<MediaStream | null>(null)
    const [endMessage, setEndMessage] = useState<string | null>(null)
    const [isMatched, setIsMatched] = useState(false)
    const [callEndsAt, setCallEndsAt] = useState<number | null>(null)
    const deadline = useRef<number | null>(null)
    const callTimer = useRef<number | undefined>(undefined)
    const hasFinished = useRef(false)
    const startPromise = useRef<Promise<void> | null>(null)
    const mediaStream = useRef<MediaStream | null>(null)
    const hasLeft = useRef(false)
    const releaseMatch = useRef<(() => void) | null>(null)
    const leaveTimer = useRef<number | undefined>(undefined)

    useEffect(() => {
        window.clearTimeout(leaveTimer.current)

        const studentId = matchRequest.student_id

        function stopLocalMedia() {
            if (mediaStream.current) stopStream(mediaStream.current)
            mediaStream.current = null
            setLocalMediaStream(null)
            setLocalStream(null)
        }

        function finishCall(message: string | null) {
            if (hasFinished.current) return
            hasFinished.current = true

            window.clearTimeout(callTimer.current)

            stopRecordingLocalStream().then((blob) => {
                if (blob.size === 0) 
                    return
                if (blob.size > 0) 
                    uploadAudio(blob, studentId).catch((error) => console.error('Audio upload failed:', error))

                // const url = URL.createObjectURL(blob)
                // const audio = new Audio(url)
                // audio.onended = () => URL.revokeObjectURL(url)   // free the memory when done
                // audio.play().catch((error) => console.error('Playback failed:', error))
            })

            if (message) setEndMessage(message)
            stopLocalMedia()

            if (releaseMatch.current) releaseMatch.current()
            releaseMatch.current = null
        }

        function handleTimeUp() {
            finishCall(TIME_UP_MESSAGE)
            disconnectSignaling()
        }

        function handleMatchFound(sessionId: string) {
            setIsMatched(true)
            releaseMatch.current = () =>
                sendMatchmakingRequest(`sessions/${sessionId}/end`, 'POST', { student_id: studentId })
        }

        function handleConnected() {
            if (deadline.current !== null || hasFinished.current) 
                return

            deadline.current = Date.now() + CALL_DURATION_MS
            setCallEndsAt(deadline.current)
            callTimer.current = window.setTimeout(handleTimeUp, CALL_DURATION_MS)
            startRecordingLocalStream(mediaStream.current);
        }

        function handleCallEnded(reason: CallEndReason) {
            const isAlmostOver = deadline.current !== null
                && deadline.current - Date.now() < TIMER_DIFFERENCE_MS

            if (reason === 'peer-left' && isAlmostOver) {
                finishCall(TIME_UP_MESSAGE)
            } else {
                finishCall(END_MESSAGES[reason] ?? 'The call ended unexpectedly.')
            }
        }

        async function openCamera() {
            try {
                return await enableCameraAndMicrophone()
            } catch (error) {
                console.error('Could not open the camera and microphone:', error)
                setEndMessage('Allow your camera and microphone to start a call.')
                return null
            }
        }

        async function findPartner() {
            try {
                releaseMatch.current = () => sendMatchmakingRequest(`matches/${studentId}`, 'DELETE')
                await FindMatchedPartnerToPractice(matchRequest)
            } catch (error) {
                console.error('Could not find a partner:', error)
                finishCall('Could not find a partner. Please try again.')
            }
        }

        async function start() {
            const stream = await openCamera()
            if (!stream) 
                return

            if (hasLeft.current) {
                stopStream(stream)
                return
            }

            mediaStream.current = stream
            setLocalMediaStream(stream)
            setLocalStream(stream)

            await findPartner()
        }

        async function leaveCall() {
            hasLeft.current = true
            await startPromise.current
            finishCall(null)
            disconnectSignaling()
            setCallHandlers({})
        }

        setCallHandlers({
            onRemoteStream: setRemoteStream,
            onMatchFound: handleMatchFound,
            onConnected: handleConnected,
            onCallEnded: handleCallEnded,
        })

        if (!startPromise.current) startPromise.current = start()

        return () => {
            leaveTimer.current = window.setTimeout(leaveCall, 0)
        }
    }, [matchRequest])

    const status = endMessage
        ?? (callEndsAt ? 'Connected'
            : isMatched ? 'Connecting to your partner...'
            : localStream ? 'Looking for a partner...'
            : 'Waiting for your camera and microphone...')

    return (
        <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/60 p-4 backdrop-blur-sm">
            <section
                role="dialog"
                aria-modal="true"
                aria-labelledby="video-call-title"
                className="max-h-[95vh] w-full max-w-[1600px] overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl"
            >
                <div className="flex items-center justify-between gap-4">
                    <h2 id="video-call-title" className="text-xl font-bold text-slate-900">
                        Practice session
                    </h2>
                    {callEndsAt && !endMessage && <CallCountdown endsAt={callEndsAt} />}
                </div>
                <p role="status" className="mt-1 text-sm text-slate-500">{status}</p>

                <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
                    <VideoPanel label="Partner" stream={remoteStream} placeholder={status} />
                    <VideoPanel
                        label="You"
                        stream={localStream}
                        placeholder={endMessage ? 'Your camera is off.' : 'Starting your camera...'}
                        isLocal
                    />
                </div>

                <div className="mt-5 flex justify-center">
                    <button
                        type="button"
                        onClick={onClose}
                        className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-red-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition duration-200 hover:bg-red-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2"
                    >
                        <PhoneOff size={18} aria-hidden="true" />
                        {endMessage ? 'Close' : isMatched ? 'End call' : 'Cancel'}
                    </button>
                </div>
            </section>
        </div>
    )
}

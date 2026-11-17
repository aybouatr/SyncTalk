import { useEffect, useRef, useState } from 'react'
import { Info, Lightbulb, PhoneOff, Shuffle, UserRound } from 'lucide-react'
import { setCallHandlers } from '../services/webRtc-exchange'
import {
    createCallContext, start, leaveCall,
    handleMatchFound, handleConnected, handleCallEnded,
    type DirectCallParams,
} from '../hooks/useVideo'
import type { MatchRequestDTO } from '../types/MatchReqRes'
import { pickRandomTopic } from '../utils/topics'

interface VideoCallProps {
    matchRequest?: MatchRequestDTO, // matchmaking call
    direct?: DirectCallParams,      // direct call (room already agreed)
    onClose: () => void
    openFeedback: () => void
    onWaitingChange: (waiting: boolean) => void
    onPartnerSelected?: (id: number) => void
}

interface VideoPanelProps {
    label: string,
    stream: MediaStream | null,
    placeholder: string,
    isLocal?: boolean,
    compact?: boolean,
    className?: string
}

interface ConfirmLeaveHintProps {
    onClose: () => void;
    onConfirmLeave: () => void;
}


const CLARIFICATION_POINTS = [
    "Complete the full 7 minutes to get your AI feedback.",
    "If you leave early, you won't get the feedback.",
    "Your partner also won't be saved as someone you can call directly.",
]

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
            className="rounded-full bg-black/50 px-4 py-1.5 text-sm font-semibold tabular-nums text-white backdrop-blur"
        >
            {Math.floor(secondsLeft / 60)}:{seconds}
        </span>
    )
}

function VideoPanel({label, stream, placeholder, isLocal = false, compact = false, className = '', }: VideoPanelProps) {
    const videoRef = useRef<HTMLVideoElement>(null)

    useEffect(() => {
        if (videoRef.current) videoRef.current.srcObject = stream
    }, [stream])

    return (
        <div className={`overflow-hidden bg-slate-900 ${className}`}>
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
                    <UserRound size={compact ? 24 : 48} aria-hidden="true" />
                    {!compact && placeholder}
                </div>
            )}
            <span className="absolute bottom-2 left-2 rounded-md bg-slate-950/70 px-2 py-1 text-xs font-medium text-white">
                {label}
            </span>
        </div>
    )
}

function ClarificationMessage() {
    return (
        <section>
            <h3 className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <Info size={14} aria-hidden="true" />
                Before you leave
            </h3>

            <p className="text-base font-semibold leading-snug text-black">
                Stay for the whole call.
            </p>

            <ul className="mt-2 space-y-2 text-sm leading-relaxed text-black">
                {CLARIFICATION_POINTS.map((point) => (
                    <li key={point}>{point}</li>
                ))}
            </ul>
        </section>
    )
}

function SuggestedTopics() {
    const [topic, setTopic] = useState(() => pickRandomTopic())

    return (
        <section className="rounded-xl bg-indigo-50 p-4 text-sm text-indigo-900">
            <h3 className="mb-2 flex items-center gap-2 font-semibold">
                <Lightbulb size={16} aria-hidden="true" />
                Need something to talk about?
            </h3>
            <p aria-live="polite">{topic}</p>
            <button
                type="button"
                onClick={() => setTopic(pickRandomTopic(topic))}
                className="mt-3 inline-flex cursor-pointer items-center gap-1.5 rounded-md bg-indigo-100 px-3 py-1.5 text-xs font-medium text-indigo-800 transition-colors hover:bg-indigo-200"
            >
                <Shuffle size={14} aria-hidden="true" />
                Another topic
            </button>
        </section>
    )
}

function handleLeaveCall(onConfirmLeave: () => void, onClose: () => void, endMessage: string | null, isMatched?: boolean) {
    if (endMessage || !isMatched) {
        onClose()
        return
    }
    onConfirmLeave();
}

function ConfirmLeaveHint({onClose, onConfirmLeave}: ConfirmLeaveHintProps) {
    return (
        <div className="fixed inset-0 z-[60] grid place-items-center bg-black/60 p-4">
            <div
                role="alertdialog"
                aria-modal="true"
                aria-labelledby="leave-title"
                aria-describedby="leave-desc"
                className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl"
            >
                <h3 id="leave-title" className="text-lg font-bold text-slate-900">
                    Leave the call?
                </h3>
                <p id="leave-desc" className="mt-2 text-sm text-slate-700">
                    If you leave now, you won't get your AI feedback and your partner won't be saved as someone you can call directly.
                </p>

                <div className="mt-5 flex justify-end gap-3">
                    <button
                        type="button"
                        autoFocus
                        onClick={onConfirmLeave}
                        className="rounded-lg bg-slate-100 px-4 py-2 text-sm font-medium text-slate-800 hover:bg-slate-200"
                    >
                        Stay
                    </button>
                    <button
                        type="button"
                        onClick={onClose}
                        className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700"
                    >
                        Leave
                    </button>
                </div>
            </div>
        </div>
    )
}

export default function VideoCall({ matchRequest, direct, onClose, openFeedback, onWaitingChange, onPartnerSelected }: VideoCallProps) {
    const [localStream, setLocalStream] = useState<MediaStream | null>(null)
    const [remoteStream, setRemoteStream] = useState<MediaStream | null>(null)
    const [endMessage, setEndMessage] = useState<string | null>(null)
    const [isMatched, setIsMatched] = useState(false)
    const [callEndsAt, setCallEndsAt] = useState<number | null>(null)
    const [confirmLeave, setConfirmLeave] = useState(false)
    const [ctx] = useState(() =>
        createCallContext({ matchRequest, direct }, {
            setLocalStream, setEndMessage, setIsMatched, setCallEndsAt, openFeedback,onWaitingChange, onClose,
        }),
    )

    useEffect(() => {
        window.clearTimeout(ctx.state.leaveTimer)

        setCallHandlers({
            setPartnerId: (id) => onPartnerSelected?.(id),
            onRemoteStream: setRemoteStream,
            onMatchFound: (sessionId) => handleMatchFound(ctx, sessionId),
            onConnected: () => handleConnected(ctx),
            onCallEnded: (reason) => handleCallEnded(ctx, reason),
        })

        if (!ctx.state.startPromise) ctx.state.startPromise = start(ctx)

        return () => {
            ctx.state.leaveTimer = window.setTimeout(() => leaveCall(ctx), 0)
        }
    }, [ctx])

    const status = endMessage
        ?? (callEndsAt ? 'Connected'
            : isMatched ? 'Connecting to your partner...'
            : localStream ? (direct ? 'Calling your partner...' : 'Looking for a partner...')
            : 'Waiting for your camera and microphone...')

    return (
        <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="video-call-title"
            className="fixed inset-0 z-50 flex flex-col bg-slate-950 lg:flex-row"
        >
            
            <main className="relative min-h-0 flex-1">
                <VideoPanel
                    label="Partner"
                    stream={remoteStream}
                    placeholder={status}
                    className="absolute inset-0"
                />

                <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between gap-4 bg-gradient-to-b from-black/60 to-transparent p-4">
                    <div>
                        <h2 id="video-call-title" className="text-lg font-bold text-white">
                            Practice session
                        </h2>
                        <p role="status" className="text-sm text-slate-200">{status}</p>
                    </div>
                    {callEndsAt && !endMessage && <CallCountdown endsAt={callEndsAt} />}
                </div>

                <VideoPanel
                    label="You"
                    stream={localStream}
                    placeholder={endMessage ? 'Your camera is off.' : 'Starting your camera...'}
                    isLocal
                    className="absolute right-4 top-20 aspect-video w-44 rounded-xl shadow-lg ring-2 ring-white/20 sm:w-64 lg:w-80"
                />

                <div className="absolute inset-x-0 bottom-4 flex justify-center">
                    <button
                        type="button"
                        onClick={() => handleLeaveCall(() => setConfirmLeave(true), onClose, endMessage, isMatched)}
                        className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-red-600 px-6 py-3 text-sm font-semibold text-white shadow-lg transition duration-200 hover:bg-red-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950"
                    >
                        <PhoneOff size={18} aria-hidden="true" />
                        {endMessage ? 'Close' : isMatched ? 'End call' : 'Cancel'}
                    </button>
                </div>
            </main>

            <aside className="flex max-h-[40%] w-full shrink-0 flex-col gap-4 overflow-y-auto bg-white p-5 lg:max-h-none lg:w-80">
                <ClarificationMessage />

                <SuggestedTopics />
            </aside>

            {confirmLeave && <ConfirmLeaveHint onClose={onClose} onConfirmLeave={() => setConfirmLeave(false)}/>}
        </div>
    )
}
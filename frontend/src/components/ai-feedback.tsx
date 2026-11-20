import { X } from 'lucide-react'
import { useQuery } from '@tanstack/react-query'
import { useLastAiFeedback } from '../services/last-AI-Feedback.API'

interface AiFeedbackProps {
    onClose: () => void
}

export default function AiFeedback({ onClose }: AiFeedbackProps) {
    const { data: feedback, isLoading, error } = useLastAiFeedback();
    const { data: streamingTranscript } = useQuery<string>({
        queryKey: ['aiFeedbackStream'],
        queryFn: () => '',
        enabled: false,
    });

    const { data: requestError } = useQuery<string | null>({
        queryKey: ['aiFeedbackError'],
        queryFn: () => null,
        enabled: false,
    });

    return (
        <div
            className="fixed inset-0 z-50 grid place-items-center bg-slate-950/60 p-4 backdrop-blur-sm"
            onClick={(event) => {
                if (event.target === event.currentTarget) onClose()
            }}
        >
            <section
                role="dialog"
                aria-modal="true"
                aria-labelledby="ai-feedback-title"
                className="max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl"
            >
                <div className="flex items-center justify-between gap-4">
                    <h2 id="ai-feedback-title" className="text-xl font-bold text-slate-900">
                        Your last AI feedback
                    </h2>
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Close AI feedback"
                        className="grid size-9 shrink-0 place-items-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900"
                    >
                        <X size={20} />
                    </button>
                </div>

                {requestError ? (
                    <p role="alert" className="mt-6 rounded-lg bg-red-50 p-4 text-sm text-red-700">
                        {requestError}
                    </p>
                ) : streamingTranscript !== undefined ? (
                    <div className="mt-5 space-y-5">
                        <div className="rounded-xl bg-slate-50 p-4">
                            <h3 className="text-sm font-semibold text-slate-900">Session transcript</h3>
                            <p className="mt-2 break-words whitespace-pre-wrap text-sm leading-relaxed text-slate-600">
                                {streamingTranscript}
                            </p>
                        </div>
                        <p className="text-sm text-slate-500" aria-live="polite">Analyzing your pronunciation and grammar...</p>
                    </div>
                ) : isLoading ? (
                    <p className="mt-6 text-sm text-slate-500">Loading your feedback...</p>
                ) : error ? (
                    <p role="alert" className="mt-6 rounded-lg bg-red-50 p-4 text-sm text-red-700">
                        Could not load your AI feedback. Please try again later.
                    </p>
                ) : feedback ? (
                    <div className="mt-5 space-y-5">
                        <div className="rounded-xl bg-slate-50 p-4">
                            <h3 className="text-sm font-semibold text-slate-900">Session transcript</h3>
                            <div className="mt-2 max-h-40 overflow-y-auto overscroll-contain pr-2">
                                <p className="break-words whitespace-pre-wrap text-sm leading-relaxed text-slate-600">
                                    {feedback.transcript}
                                </p>
                            </div>
                        </div>

                        <div className="grid gap-4 sm:grid-cols-2">
                            <section className="min-h-0 rounded-xl border border-indigo-100 p-4">
                                <div className="flex items-center justify-between gap-3">
                                    <h3 className="font-semibold text-slate-900">Pronunciation</h3>
                                    <span className="rounded-full bg-indigo-50 px-2.5 py-1 text-sm font-bold text-indigo-700">
                                        {feedback.pronunciation.score}%
                                    </span>
                                </div>
                                <div className="mt-2 max-h-56 overflow-y-auto overscroll-contain pr-2">
                                    <p className="text-sm leading-relaxed text-slate-600">{feedback.pronunciation.summary}</p>
                                    {feedback.pronunciation.issues.length > 0 && (
                                        <ul className="mt-3 space-y-3">
                                            {feedback.pronunciation.issues.map((issue) => (
                                                <li key={`${issue.word}-${issue.issue}`} className="text-sm">
                                                    <p className="font-medium text-slate-800">{issue.word}: {issue.issue}</p>
                                                    <p className="mt-1 text-slate-600">{issue.feedback}</p>
                                                </li>
                                            ))}
                                        </ul>
                                    )}
                                </div>
                            </section>

                            <section className="min-h-0 rounded-xl border border-emerald-100 p-4">
                                <div className="flex items-center justify-between gap-3">
                                    <h3 className="font-semibold text-slate-900">Grammar</h3>
                                    <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-sm font-bold text-emerald-700">
                                        {feedback.grammar.score}%
                                    </span>
                                </div>
                                <div className="mt-2 max-h-56 overflow-y-auto overflow-x-hidden overscroll-contain pr-2">
                                    <p className="text-sm leading-relaxed text-slate-600">
                                        Corrected: {feedback.grammar.corrected_text}
                                    </p>
                                    {feedback.grammar.issues.length > 0 && (
                                        <ul className="mt-3 space-y-3">
                                            {feedback.grammar.issues.map((issue) => (
                                                <li key={`${issue.original}-${issue.corrected}`} className="text-sm">
                                                    <p className="font-medium text-slate-800">
                                                        {issue.original} → {issue.corrected}
                                                    </p>
                                                    <p className="mt-1 text-slate-600">{issue.explanation}</p>
                                                </li>
                                            ))}
                                        </ul>
                                    )}
                                </div>
                            </section>
                        </div>

                        <section className="rounded-xl bg-amber-50 p-4">
                            <h3 className="font-semibold capitalize text-slate-900">
                                Speaking tone: {feedback.emotion.primary}
                            </h3>
                            <div className="mt-1 max-h-16 overflow-y-auto overflow-x-hidden overscroll-contain pr-2">
                                <p className="text-sm text-slate-600 wrap-anywhere">
                                    {feedback.emotion.explanation}
                                </p>
                            </div>
                        </section>
                    </div>
                ) : (
                    <p className="mt-6 text-sm text-slate-500">No AI feedback is available yet.</p>
                )}
            </section>
        </div>
    );
}
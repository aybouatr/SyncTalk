import { PhoneOff, UserRound } from 'lucide-react';
import type { partnerDTO } from '../types/partnerDTO';

interface CallingModalProps {
    partner: partnerDTO | null;
    onCancel: () => void;
}

const getImageUrl = (path?: string) => {
    if (!path) return '/profile.png';
    if (path.startsWith('http') || path.startsWith('blob')) return path;
    return path.startsWith('/') ? path : `/${path}`;
};

export function CallingModal({ partner, onCancel }: CallingModalProps) {
    if (!partner) return null;

    return (
        <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="calling-modal-title"
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#050548]/60 p-4 backdrop-blur-xs"
        >
            <div className="flex w-full max-w-sm flex-col items-center rounded-2xl border border-indigo-100 bg-white p-8 text-center shadow-2xl">
                {/* Pulsing Avatar */}
                <div className="relative flex items-center justify-center">
                    <span className="absolute size-24 animate-ping rounded-full bg-indigo-400/30" />
                    <span className="relative flex size-20 items-center justify-center overflow-hidden rounded-full bg-indigo-50 text-indigo-700 ring-4 ring-indigo-100">
                        {partner.pathToProfileImage ? (
                            <img
                                src={getImageUrl(partner.pathToProfileImage)}
                                alt={`${partner.userName}'s profile`}
                                className="size-full object-cover"
                            />
                        ) : (
                            <UserRound size={36} aria-hidden="true" />
                        )}
                    </span>
                </div>

                {/* Partner Name & Status */}
                <h3
                    id="calling-modal-title"
                    className="mt-5 font-display text-xl font-bold text-[#141c3a]"
                >
                    Calling {partner.userName}...
                </h3>
                <p className="mt-1.5 text-sm text-[#5576b5]">
                    Waiting for {partner.userName} to accept your practice invitation
                </p>

                {/* Animated Waiting Dots */}
                <div className="mt-5 flex items-center gap-1.5" aria-hidden="true">
                    <span className="size-2 animate-bounce rounded-full bg-indigo-600 [animation-delay:-0.3s]" />
                    <span className="size-2 animate-bounce rounded-full bg-indigo-600 [animation-delay:-0.15s]" />
                    <span className="size-2 animate-bounce rounded-full bg-indigo-600" />
                </div>

                {/* Cancel Action */}
                <button
                    type="button"
                    onClick={onCancel}
                    className="mt-7 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-rose-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-rose-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 focus-visible:ring-offset-2"
                >
                    <PhoneOff className="size-4" aria-hidden="true" />
                    Cancel call
                </button>
            </div>
        </div>
    );
}
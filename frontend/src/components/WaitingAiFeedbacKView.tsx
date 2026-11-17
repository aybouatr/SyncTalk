export function WaitingUi() {
    return (
        <div className="fixed inset-0 z-[55] grid place-items-center bg-black/60 p-4">
            <div
                role="status"
                aria-live="polite"
                className="flex w-full max-w-sm flex-col items-center gap-5 rounded-2xl bg-white p-8 text-center shadow-2xl"
            >
                <span
                    aria-hidden="true"
                    className="size-14 animate-spin rounded-full border-4 border-green-100 border-t-green-600 motion-reduce:animate-none"
                />
                <div>
                    <h3 className="text-lg font-bold text-green-700">
                        Waiting for your AI feedback
                    </h3>
                    <p className="mt-1 text-sm text-slate-600">
                        This usually takes a few seconds.
                    </p>
                </div>
            </div>
        </div>
    )
}

import Navbar from "../../components/Navbar/Navbar";
import { ArrowRight } from "lucide-react";

function Dashboard() {
    return (
        <>
            <header>
                <Navbar />
            </header>

            <main>
                <div className="mt-[200px] mx-[360px]">
                        <p className="inline-block rounded-full bg-blue-100 px-3 py-1 text-sm font-medium text-blue-500 shadow-lg">
                            Discover. Match. Connect instantly.
                        </p>
                    <div className="flex flex-col sm:flex-row items-center gap-4">
                    <button
                        type="button"
                        className="group w-full sm:w-auto inline-flex items-center justify-center gap-3 rounded-xl bg-indigo-700 px-8 py-4 text-base font-semibold text-white shadow-lg shadow-indigo-500/30 transition hover:scale-[1.02] hover:shadow-indigo-500/50 active:scale-95"
                    >
                        Get Started Free
                        <ArrowRight
                        size={20}
                        className="transition-transform group-hover:translate-x-1"
                        />
                    </button>

                    <button
                        type="button"
                        className="w-full sm:w-auto rounded-xl border border-slate-300 bg-white px-8 py-4 text-base font-semibold text-slate-700 transition hover:bg-slate-100 active:scale-95"
                    >
                        Learn More
                    </button>
                    </div>
                </div>
            </main>
        </>
    );
}

export default Dashboard;
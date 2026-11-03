import LiveSyncRadar from './HerSectionimage';
import { ArrowRight, Star } from "lucide-react";
import { useNavigate } from "react-router-dom";

export default function HeroSection() {
    const navigate = useNavigate();

    return (
        <section className="border-b border-slate-200 bg-white px-6 py-20 lg:px-16 ">
        {/* // <section className="min-h-screen bg-slate-50 px-6 lg:px-16 py-12"> */}
            <div className="max-w-7xl mx-auto pt-16 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
                
                {/* Left Column: Text & CTA Actions */}
                <div className="lg:col-span-6 flex flex-col items-start">
                    <p className="inline-block rounded-full bg-blue-100 px-3 py-1 text-sm font-medium text-blue-500 shadow-sm mb-4">
                        Discover. Match. Connect instantly.
                    </p>
                    
                    <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-slate-900 leading-tight">
                        Meet. Talk. 
                        <p className="text-indigo-600">Connect.</p>
                    </h1>

                    <p className="mt-4 text-lg leading-relaxed text-slate-600 mb-6">
                        SyncTalk is a social communication platform designed to help you
                        discover remarkable people based on shared interests, jump into
                        meaningful 1-to-1 conversations, and build real bonds.
                    </p>    

                    <div className="flex flex-col sm:flex-row items-center gap-4 w-full sm:w-auto">
                        <button
                            type="button"
                            onClick={() => navigate("/register")}
                            className="group w-full sm:w-auto inline-flex items-center justify-center gap-3 rounded-xl bg-indigo-700 px-8 py-4 text-base font-semibold text-white shadow-lg shadow-indigo-500/30 transition hover:scale-[1.02] hover:shadow-indigo-500/50 active:scale-95">
                            Get Started Free
                            <ArrowRight size={20} className="transition-transform group-hover:translate-x-1"/>
                        </button>
                        <button
                            type="button"
                            onClick={() => navigate("/explore")}
                            className="w-full sm:w-auto rounded-xl border border-slate-300 bg-white px-8 py-4 text-base font-semibold text-slate-700 transition hover:bg-slate-100 active:scale-95">
                            Learn More
                        </button>
                    </div>

                    {/* Trust Section */}
                    <div className="mt-12 flex w-full flex-wrap items-center gap-8 border-t border-slate-200 pt-8 text-sm text-slate-500">
                    <div className="flex items-center gap-2">
                        <div className="flex -space-x-2">
                        {["U1", "U2", "U3"].map((u, i) => (
                            <img
                            key={u}
                            className="h-8 w-8 rounded-full border-2 border-white object-cover"
                            src={`https://placehold.co/100x100/${["6366f1", "06b6d4", "10b981"][i]}/ffffff?text=${u}`}
                            alt={u}
                            />
                        ))}
                        </div>
                        <span>
                        <b className="font-semibold text-slate-900">0</b> active talkers
                        </span>
                    </div>

                    <div className="flex items-center gap-1 text-slate-300">
                        {[...Array(5)].map((_, i) => (
                        <Star key={i} size={16} />
                        ))}
                        <span className="ml-1 font-semibold text-slate-700">0/5</span>
                    </div>
                    </div>
                    {/* <div className="mt-12 flex flex-wrap items-center gap-8 border-t border-slate-200 pt-8 text-sm text-slate-500 w-full">
                        <div className="flex items-center gap-2">
                            <div className="flex -space-x-2">
                                {["U1", "U2", "U3"].map((u, i) => (
                                    <img
                                        key={u}
                                        className="h-8 w-8 rounded-full border-2 border-white object-cover"
                                        src={`https://placehold.co/100x100/${["6366f1", "06b6d4", "10b981"][i]}/ffffff?text=${u}`}
                                        alt={u}
                                    />
                                ))}
                            </div>
                            <span>
                                <b className="font-semibold text-slate-900">10k+</b> active talkers
                            </span>
                        </div>

                        <div className="flex items-center gap-1 text-amber-500">
                            {[...Array(5)].map((_, i) => (
                                <Star key={i} size={16} fill="currentColor"/>
                            ))}
                            <span className="ml-1 font-semibold text-slate-700">4.9/5</span>
                        </div>
                    </div> */}
                </div>

                {/* Right Column: The Radar Component */}
                <div className="lg:col-span-6 flex justify-center lg:justify-end">
                    <LiveSyncRadar />
                </div>
            </div>
        </section>
    );
}
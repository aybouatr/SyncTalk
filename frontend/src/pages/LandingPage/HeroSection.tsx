import LiveSyncRadar from "./HerSectionimage";
import { ArrowRight, Star } from "lucide-react";
import { useNavigate } from "react-router-dom";
import Navbar from "../../components/Navbar/LandingPageNavbar";

export default function HeroSection() {
  const navigate = useNavigate();

  return (
    <>
    <Navbar />
    <section className="border-b border-slate-200 bg-white px-6 py-20 lg:px-16">
      <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 pt-16 md:grid-cols-12 md:gap-8 lg:gap-12">
        {/* Left column: text and buttons */}
        <div className="flex flex-col items-start md:col-span-6">
          <p className="mb-4 inline-block rounded-full bg-blue-100 px-3 py-1 text-sm font-medium text-blue-500 shadow-sm">
            Discover. Match. Connect instantly.
          </p>

          <h1 className="text-4xl font-bold leading-tight tracking-tight text-slate-900 lg:text-5xl">
            Meet. Talk.
            <span className="block text-indigo-600">Connect.</span>
          </h1>

          <p className="mb-6 mt-4 text-base leading-relaxed text-slate-600 lg:text-lg">
            SyncTalk is a social communication platform designed to help you
            discover remarkable people based on shared interests, jump into
            meaningful 1-to-1 conversations, and build real bonds.
          </p>

          <div className="flex w-full flex-col items-center gap-4 sm:w-auto sm:flex-row md:flex-wrap">
            <button
              type="button"
              onClick={() => navigate("/register")}
              className="group inline-flex w-full items-center justify-center gap-3 rounded-xl bg-indigo-700 px-6 py-4 text-base font-semibold text-white shadow-lg shadow-indigo-500/30 transition hover:scale-[1.02] hover:shadow-indigo-500/50 active:scale-95 sm:w-auto lg:px-8"
            >
              Get Started Free
              <ArrowRight size={20} className="transition-transform group-hover:translate-x-1" />
            </button>
            <button
              type="button"
              onClick={() => navigate("/explore")}
              className="w-full rounded-xl border border-slate-300 bg-white px-6 py-4 text-base font-semibold text-slate-700 transition hover:bg-slate-100 active:scale-95 sm:w-auto lg:px-8"
            >
              Learn More
            </button>
          </div>

          {/* Trust section */}
          <div className="mt-12 flex w-full flex-wrap items-center gap-x-8 gap-y-4 border-t border-slate-200 pt-8 text-sm text-slate-500">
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
                <Star key={i} size={16} fill="currentColor" />
              ))}
              <span className="ml-1 font-semibold text-slate-700">4.9/5</span>
            </div>
          </div>
        </div>

        {/* Right column: image (below text on phones, beside text from md) */}
        <div className="flex justify-center md:col-span-6 md:justify-end">
          <LiveSyncRadar />
        </div>
      </div>
    </section>
    </>
  );
}
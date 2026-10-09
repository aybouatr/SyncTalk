import type { ReactNode } from "react";
import { ArrowRight, Bot, Sparkles, Video } from "lucide-react";
import ParticleBrain from "./LiveSyncRadar";

const GREEN = "text-[#4dff4d]";

function Card({
  title, tag, pos, float, children,
}: {
  title: string; tag: ReactNode; pos: string; float: string; children: ReactNode;
}) {
  return (
    <div className={`absolute z-10 hidden w-60 lg:block ${pos} ${float}`}>
      <div className="rounded-2xl border border-white/10 bg-black/50 p-4 shadow-2xl shadow-black/70 backdrop-blur-md">
        <div className="mb-3 flex items-center justify-between text-xs">
          <span className="font-semibold text-white">{title}</span>
          <span className={`flex items-center gap-1 text-[10px] ${GREEN}`}>{tag}</span>
        </div>
        {children}
      </div>
    </div>
  );
}

function HeroSection() {
  return (
    <section className="relative isolate min-h-[90vh] overflow-hidden bg-[#070907] text-white">
      {/* soft green light behind the brain */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_55%_55%_at_64%_50%,rgba(77,255,77,0.13),transparent_70%)]" />

      {/* the brain (canvas) */}
      <ParticleBrain />

      {/* dark fade on the left, so the text is easy to read */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#070907] via-[#070907]/60 to-transparent lg:via-[#070907]/30" />

      {/* text */}
      <div className="relative z-10 mx-auto flex min-h-[90vh] max-w-7xl items-center px-6 py-20">
        <div className="max-w-xl">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#4dff4d]/30 bg-[#4dff4d]/10 px-4 py-1.5 text-sm font-medium text-[#4dff4d]">
            <Sparkles size={16} />
            Discover. Match. Connect instantly.
          </span>

          <h1 className="mt-6 text-6xl font-bold leading-[1.05] tracking-tight md:text-7xl">
            Meet. Talk.
            <span className={`block ${GREEN}`}>Connect.</span>
          </h1>

          <p className="mt-6 text-lg leading-relaxed text-neutral-400">
            SyncTalk is a social communication platform designed to help you
            discover remarkable people based on shared interests, jump into
            meaningful 1-to-1 conversations, and build real bonds.
          </p>

          <div className="mt-8 flex flex-col gap-4 sm:flex-row">
            <button
              type="button"
              className="group inline-flex items-center justify-center gap-3 rounded-full bg-[#4dff4d] px-8 py-4 text-base font-semibold text-black shadow-[0_0_40px_rgba(77,255,77,0.35)] transition hover:scale-[1.03] active:scale-95"
            >
              Get Started Free
              <ArrowRight size={20} className="transition-transform group-hover:translate-x-1" />
            </button>
            <button
              type="button"
              className="rounded-full border border-white/20 px-8 py-4 text-base font-semibold text-white transition hover:bg-white/10 active:scale-95"
            >
              Learn More
            </button>
          </div>
        </div>
      </div>

      {/* floating cards: the relationship between the 3 ideas */}
      <Card
        title="Live call"
        tag={<><span className="h-1.5 w-1.5 rounded-full bg-[#4dff4d] motion-safe:animate-ping" />WebRTC</>}
        pos="right-[4%] top-[12%]"
        float="motion-safe:animate-[float_6s_ease-in-out_infinite]"
      >
        <div className="flex items-center gap-2 text-[11px] text-neutral-300">
          <Video size={14} className={GREEN} /> Sara ↔ Alex
        </div>
        <div className="mt-3 flex h-8 items-end gap-1">
          {Array.from({ length: 12 }).map((_, i) => (
            <span
              key={i}
              className="h-full w-1.5 origin-bottom rounded-sm bg-[#4dff4d] motion-safe:animate-[bar_1s_ease-in-out_infinite]"
              style={{ animationDelay: `${i * 0.1}s` }}
            />
          ))}
        </div>
      </Card>

      <Card
        title="AI feedback"
        tag={<><Bot size={12} />Live</>}
        pos="bottom-[10%] right-[6%]"
        float="motion-safe:animate-[float_7s_ease-in-out_infinite_1s]">
        <p className="text-[11px] text-neutral-500 line-through">I go to school yesterday.</p>
        <p className={`mt-1 text-[11px] font-semibold ${GREEN}`}>I went to school yesterday.</p>
        <div className="mt-3 flex items-center gap-2">
          <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/10">
            <div className="h-full w-[68%] rounded-full bg-[#4dff4d]" />
          </div>
          <span className="text-[10px] text-neutral-400">B1 → B2</span>
        </div>
      </Card>
    </section>
  );
}

export default HeroSection;
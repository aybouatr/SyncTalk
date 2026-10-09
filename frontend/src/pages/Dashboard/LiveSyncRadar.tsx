import { useEffect, useRef, type ReactNode } from "react";
import { Bot, Languages, Video } from "lucide-react";

/* ---------- Particle globe (canvas) ---------- */
function ParticleGlobe() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const parent = canvas.parentElement!;
    const ctx = canvas.getContext("2d")!;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    let w = 0;
    let h = 0;
    let raf = 0;
    let angle = 0;
    let tiltX = 0;
    const mouse = { x: -9999, y: -9999 };

    const resize = () => {
      const r = parent.getBoundingClientRect();
      w = r.width;
      h = r.height;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(parent);

    /* Build the points */
    type P = {
      x: number; y: number; z: number; // position on the unit sphere
      ox: number; oy: number;          // offset caused by the mouse
      vx: number; vy: number;          // speed of that offset
      dust: boolean;
    };
    const pts: P[] = [];
    const golden = Math.PI * (3 - Math.sqrt(5));
    const SPHERE = 1500;

    for (let i = 0; i < SPHERE; i++) {
      const y = 1 - (i / (SPHERE - 1)) * 2;
      const r = Math.sqrt(1 - y * y);
      const th = golden * i;
      let x = Math.cos(th) * r;
      let z = Math.sin(th) * r;
      let yy = y;
      // small bumps, so it feels organic and not a perfect ball
      const k = 1 + 0.07 * Math.sin(5 * x + 3 * yy) * Math.cos(4 * z);
      x *= k; yy *= k; z *= k;
      pts.push({ x, y: yy, z, ox: 0, oy: 0, vx: 0, vy: 0, dust: false });
    }
    for (let i = 0; i < 350; i++) {
      const u = Math.random() * 2 - 1;
      const t = Math.random() * Math.PI * 2;
      const r = Math.sqrt(1 - u * u);
      const d = 1.15 + Math.random() * 0.9;
      pts.push({
        x: Math.cos(t) * r * d, y: u * d, z: Math.sin(t) * r * d,
        ox: 0, oy: 0, vx: 0, vy: 0, dust: true,
      });
    }

    /* Mouse */
    const onMove = (e: MouseEvent) => {
      const r = parent.getBoundingClientRect();
      mouse.x = e.clientX - r.left;
      mouse.y = e.clientY - r.top;
    };
    const onLeave = () => { mouse.x = -9999; mouse.y = -9999; };
    parent.addEventListener("mousemove", onMove);
    parent.addEventListener("mouseleave", onLeave);

    /* Animation loop */
    const RADIUS = 110; // mouse effect size in px
    const frame = () => {
      ctx.clearRect(0, 0, w, h);
      if (!reduce) angle += 0.003;

      // the globe leans toward the mouse
      const targetTilt = mouse.y > -9000 ? (mouse.y / h - 0.5) * 0.7 : 0;
      tiltX += (targetTilt - tiltX) * 0.05;

      const R = Math.min(w, h) * 0.3;
      const ca = Math.cos(angle), sa = Math.sin(angle);
      const cx = Math.cos(tiltX), sx = Math.sin(tiltX);

      for (const p of pts) {
        // 1) rotate in 3D
        const x1 = p.x * ca + p.z * sa;
        const z1 = -p.x * sa + p.z * ca;
        const y2 = p.y * cx - z1 * sx;
        const z2 = p.y * sx + z1 * cx;

        // 2) perspective: near points look bigger and move more
        const f = 1 / (1 - z2 * 0.3);
        const px = w / 2 + x1 * R * f;
        const py = h / 2 + y2 * R * f;

        // 3) the mouse pushes the dot away
        const dx = px + p.ox - mouse.x;
        const dy = py + p.oy - mouse.y;
        const d = Math.hypot(dx, dy);
        let near = 0;
        if (d < RADIUS && d > 0.001) {
          near = 1 - d / RADIUS;
          p.vx += (dx / d) * near * 2.2;
          p.vy += (dy / d) * near * 2.2;
        }

        // 4) a spring pulls it back, friction slows it down
        p.vx += -p.ox * 0.04; p.vy += -p.oy * 0.04;
        p.vx *= 0.9; p.vy *= 0.9;
        p.ox += p.vx; p.oy += p.vy;

        // 5) draw: far = dim, near = bright
        const depth = (z2 + 1) / 2; // 0..1
        const base = p.dust ? 0.15 + depth * 0.3 : 0.2 + depth * 0.8;
        const a = Math.min(1, base + near * 0.6);
        const s = (p.dust ? 1 : 1.4) * f;
        ctx.fillStyle = near > 0.2
          ? `rgba(220,255,230,${a})`
          : `rgba(74,222,128,${a})`;
        ctx.fillRect(px + p.ox, py + p.oy, s, s);
      }
      raf = requestAnimationFrame(frame);
    };
    frame();

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      parent.removeEventListener("mousemove", onMove);
      parent.removeEventListener("mouseleave", onLeave);
    };
  }, []);

  return <canvas ref={ref} className="absolute inset-0 h-full w-full" />;
}

/* ---------- Panel: one dark HUD card ---------- */
type PanelProps = {
  code: string;
  status: ReactNode;
  pos: string;
  width: string;
  float: string;
  children: ReactNode;
};

function Panel({ code, status, pos, width, float, children }: PanelProps) {
  return (
    <div className={`absolute z-10 ${pos} ${float}`}>
      <div
        className={`${width} rounded-xl border border-white/10 bg-neutral-900/70 font-mono text-white shadow-2xl shadow-black/60 backdrop-blur-md`}
      >
        <div className="flex items-center justify-between border-b border-white/10 px-3 py-1.5 text-[10px] tracking-widest text-green-400">
          <span>{code}</span>
          <span className="flex items-center gap-1.5">{status}</span>
        </div>
        <div className="p-3">{children}</div>
      </div>
    </div>
  );
}

/* ---------- Main ---------- */
export default function LiveSyncRadar() {
  return (
    <div className="relative h-[560px] w-full overflow-hidden rounded-3xl border border-white/10 bg-[#0a0a0a] bg-[radial-gradient(ellipse_at_center,rgba(34,197,94,0.14),transparent_60%)]">
      <ParticleGlobe />

      {/* Connection lines */}
      <svg
        className="pointer-events-none absolute inset-0 h-full w-full"
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        fill="none"
      >
        {[
          [22, 16],
          [80, 48],
          [24, 86],
        ].map(([x, y], i) => (
          <line
            key={i}
            x1="50" y1="50" x2={x} y2={y}
            stroke="#4ade80"
            strokeOpacity="0.35"
            strokeWidth="1"
            strokeDasharray="3 5"
            vectorEffect="non-scaling-stroke"
            className="motion-safe:animate-[dash_1.2s_linear_infinite]"
          />
        ))}
      </svg>

      {/* Center label */}
      <div className="pointer-events-none absolute left-1/2 top-1/2 z-10 -translate-x-1/2 -translate-y-1/2">
        <div className="relative flex items-center gap-2 rounded-full bg-green-400 px-4 py-2 font-mono text-[11px] font-bold tracking-[0.2em] text-black shadow-[0_0_40px_rgba(74,222,128,0.6)]">
          <span className="absolute inset-0 rounded-full border border-green-300 motion-safe:animate-ping" />
          <Languages size={16} />
          ENGLISH
        </div>
      </div>

      {/* Tiny system text */}
      <p className="absolute left-5 top-4 font-mono text-[9px] tracking-widest text-neutral-500">
        SYS://SYNCTALK · ONLINE
      </p>

      {/* Panel 01: live call */}
      <Panel
        code="[01] LIVE_CALL"
        status={
          <>
            <span className="h-1.5 w-1.5 rounded-full bg-green-400 motion-safe:animate-[blink_1s_steps(2)_infinite]" />
            WEBRTC
          </>
        }
        pos="left-[3%] top-[8%]"
        width="w-56"
        float="motion-safe:animate-[float_6s_ease-in-out_infinite]"
      >
        <div className="flex items-center gap-2 text-[11px] text-neutral-300">
          <Video size={14} className="text-green-400" /> SARA ↔ ALEX
        </div>
        <div className="mt-3 flex h-8 items-end gap-1">
          {Array.from({ length: 12 }).map((_, i) => (
            <span
              key={i}
              className="h-full w-1.5 origin-bottom rounded-sm bg-green-400 motion-safe:animate-[bar_1s_ease-in-out_infinite]"
              style={{ animationDelay: `${i * 0.1}s` }}
            />
          ))}
        </div>
        <p className="mt-2 text-[10px] text-neutral-500">LATENCY: 42ms</p>
      </Panel>

      {/* Panel 02: AI feedback */}
      <Panel
        code="[02] AI_FEEDBACK"
        status={
          <>
            <Bot size={12} /> LIVE
          </>
        }
        pos="right-[3%] top-[38%]"
        width="w-60"
        float="motion-safe:animate-[float_7s_ease-in-out_infinite_1s]"
      >
        <p className="text-[11px] text-neutral-500 line-through">
          - I go to school yesterday.
        </p>
        <p className="mt-1 text-[11px] font-bold text-green-400">
          + I went to school yesterday.
        </p>
        <div className="mt-3 flex gap-1 text-[10px]">
          <span className="rounded border border-white/20 px-2 py-0.5 text-neutral-300">
            GRAMMAR
          </span>
          <span className="rounded bg-green-400 px-2 py-0.5 font-bold text-black">
            ACC 87%
          </span>
        </div>
      </Panel>

      {/* Panel 03: level */}
      <Panel
        code="[03] LEVEL"
        status="B1 → B2"
        pos="bottom-[7%] left-[5%]"
        width="w-52"
        float="motion-safe:animate-[float_8s_ease-in-out_infinite_2s]"
      >
        <div className="flex gap-0.5">
          {Array.from({ length: 10 }).map((_, i) => (
            <span
              key={i}
              className={`h-3 flex-1 rounded-sm ${
                i < 7 ? "bg-green-400" : "bg-white/10"
              }`}
            />
          ))}
        </div>
        <p className="mt-2 text-[10px] text-neutral-500">
          PROGRESS: 68% TO NEXT LEVEL
        </p>
      </Panel>
    </div>
  );
}
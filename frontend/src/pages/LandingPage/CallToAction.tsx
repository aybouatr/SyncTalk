import { useNavigate } from "react-router-dom";

type Step = {
  num: string;
  title: string;
  description: string;
  image: string;
  layout: "phone" | "scene";
};

const steps: Step[] = [
  {
    num: "01",
    title: "Create your account",
    description: "Tell us your languages and what you like to talk about.",
    image: "/createAccountImage.svg",
    layout: "phone",
  },
  {
    num: "02",
    title: "Meet your welcome guide",
    description: "A certified guide checks your camera and helps you get ready.",
    image: "/step2-combined-Photoroom.png",
    layout: "scene",
  },
  {
    num: "03",
    title: "Get matched & talk",
    description: "Start your first 1:1 video call with a native speaker.",
    image: "/step3-combined-Photoroom.png",
    layout: "scene",
  },
];

function ArrowRightIcon({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path d="M4 10h12M11 5l5 5-5 5" />
    </svg>
  );
}

function StepCard({ num, title, description, image, layout, isLast }: Step & { isLast: boolean }) {
  return (
    <li className="relative">
      {/* The card lifts on hover; the arrow stays put between cards */}
      <div className="flex h-full flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white text-left shadow-sm transition hover:-translate-y-1 hover:shadow-lg hover:shadow-indigo-100">
        {/* Same panel for every step, so the three images line up */}
        <div className="relative aspect-[4/3] overflow-hidden bg-gradient-to-b from-indigo-50 to-white">
          <div
            aria-hidden="true"
            className="absolute inset-0 opacity-60 [background-image:radial-gradient(var(--color-indigo-200)_1px,transparent_1px)] [background-size:18px_18px] [mask-image:linear-gradient(to_bottom,black,transparent)]"
          />
          {layout === "phone" ? (
            <img
              src={image}
              alt=""
              loading="lazy"
              className="absolute bottom-0 left-1/2 w-[52%] -translate-x-1/2 translate-y-[28%] drop-shadow-xl"
            />
          ) : (
            <img
              src={image}
              alt=""
              loading="lazy"
              className="absolute inset-0 m-auto w-[94%] object-contain"
            />
          )}
        </div>

        <div className="flex flex-1 flex-col border-t border-slate-100 p-6">
          <span className="text-sm font-bold tracking-wide text-indigo-600">Step {num}</span>
          <h3 className="mt-2 text-xl font-bold tracking-tight text-slate-900">{title}</h3>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">{description}</p>
        </div>
      </div>

      {/* Arrow to the next step, desktop only */}
      {!isLast && (
        <span
          aria-hidden="true"
          className="absolute -right-[22px] top-1/3 z-10 hidden h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white text-indigo-600 shadow-md md:flex"
        >
          <ArrowRightIcon className="h-4 w-4" />
        </span>
      )}
    </li>
  );
}

export default function CallToAction() {
  const navigate = useNavigate();

  return (
    <section id="how-it-works" className="bg-gray-50 px-4 py-20 scroll-mt-20">
      <div className="mx-auto max-w-6xl text-center">
        <p className="text-sm font-semibold uppercase tracking-wide text-indigo-600">
          How it works
        </p>
        <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
          Start in 3 simple steps
        </h2>
        <p className="mx-auto mt-4 max-w-xl text-base text-slate-600 sm:text-lg">
          From sign-up to your first video call with a native speaker, in just a few minutes.
        </p>

        <ol className="mt-14 grid grid-cols-1 gap-6 md:grid-cols-3 md:gap-8">
          {steps.map((step, index) => (
            <StepCard key={step.num} {...step} isLast={index === steps.length - 1} />
          ))}
        </ol>

        <div className="mt-12 flex flex-col items-center gap-3">
          <button
            type="button"
            onClick={() => navigate("/register")}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-8 py-4 text-base font-semibold text-white shadow-lg shadow-indigo-600/25 transition hover:bg-indigo-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/60 focus-visible:ring-offset-2 active:scale-[0.98]"
          >
            Start now
            <ArrowRightIcon className="h-4 w-4" />
          </button>
          <p className="text-sm text-slate-500">
            Already have an account?{" "}
            <button
              type="button"
              onClick={() => navigate("/login")}
              className="font-semibold text-indigo-600 hover:text-indigo-700 hover:underline"
            >
              Sign in
            </button>
          </p>
        </div>
      </div>
    </section>
  );
}

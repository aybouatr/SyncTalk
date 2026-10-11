import { useNavigate } from "react-router-dom";

export default function CallToAction() 
{
  const navigate = useNavigate();

  const onStart = () => {
    navigate("/login");
  };

  return (
    <section className="border-t border-slate-200 bg-gradient-to-b from-white to-indigo-50 px-4 py-20 dark:border-slate-700 dark:from-slate-950 dark:to-indigo-950">
      <div className="mx-auto max-w-5xl text-center">
        <h2 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-slate-100 sm:text-5xl">
          Ready to meet someone new?
        </h2>

        <p className="mx-auto mt-6 max-w-xl text-lg text-slate-600 dark:text-slate-300">
          Join thousands of curious minds having genuine 1-to-1 conversations
          right now.
        </p>

        <button
          type="button"
          onClick={onStart}   
          className="mt-8 rounded-xl bg-indigo-600 px-8 py-4 text-lg font-bold text-white shadow-xl shadow-indigo-600/30 transition hover:scale-[1.03] hover:shadow-indigo-600/50 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2"
        >
          Start Talking
        </button>
      </div>
    </section>
  );
}
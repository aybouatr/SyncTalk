const faqs = [
  {
    question: "How long are the conversations on SyncTalk?",
    answer:
      "Conversations typically last between 3 to 10 minutes. This structured timeframe keeps chats dynamic, engaging, and respectful of everyone's schedule.",
  },
  {
    question: "Is SyncTalk free to use?",
    answer:
      "Yes! You can discover matches, participate in conversations, and access daily matches completely free of charge.",
  },
  {
    question: "How does the AI communication feedback work?",
    answer:
      "After conversations, optional gentle AI insights highlight your speaking cadence, clarity, and listening balance to help you improve over time.",
  },
];

export default function Faq() {
  return (
    <section id="faq"  className="border-t border-slate-200 bg-white px-4 py-20 dark:border-slate-700 dark:bg-slate-950 scroll-mt-20">
      <div className="mx-auto max-w-4xl">
        <div className="text-center">
          <p className="text-sm font-semibold uppercase tracking-wide text-indigo-600">
            Got Questions?
          </p>
          <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100 sm:text-4xl">
            Frequently Asked Questions
          </h2>
        </div>

        <div className="mt-12 space-y-4">
          {faqs.map((f) => (
            <div
              key={f.question}
              className="rounded-2xl border border-slate-200 bg-slate-50 p-6 transition hover:bg-slate-800 hover:shadow-md dark:border-slate-700 dark:bg-slate-900"
            >
              <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">{f.question}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">{f.answer}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
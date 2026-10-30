import { useEffect, useState } from "react";
import FeatureList from "./FeatureList";
import SyncTalkFeedback from "./SyncTalkFeedback";
import type { Feedback } from "../../types/feedback";

const items = [
  "Structured 3-to-10 minute focused conversations",
  "Real-time audio check & echo cancellation",
  "Private, encrypted, and distraction-free environment",
];

const feedbacks: Feedback[] = [
  {
    coachMessage:
      "Great pacing and active listening demonstrated during your session on Quantum Computing.",
    clarityScore: 94,
    clarityNote: "Exceptional articulation!",
  },
  {
    coachMessage:
      "You asked thoughtful follow-up questions about startup funding. Try pausing a little longer before answering.",
    clarityScore: 86,
    clarityNote: "Clear and confident.",
  },
  {
    coachMessage:
      "Strong storytelling when you described your first coding project. Your examples kept the conversation lively.",
    clarityScore: 91,
    clarityNote: "Very engaging delivery!",
  },
  {
    coachMessage:
      "You spoke quickly when explaining machine learning. Slowing down would help your partner follow the ideas.",
    clarityScore: 72,
    clarityNote: "Good ideas, pace needs work.",
  },
  {
    coachMessage:
      "Excellent balance between talking and listening. You gave your partner space to share their opinion on climate tech.",
    clarityScore: 89,
    clarityNote: "Well balanced conversation.",
  },
  {
    coachMessage:
      "You used many filler words (um, like) while discussing game design. Short pauses can replace them.",
    clarityScore: 68,
    clarityNote: "Room to improve.",
  },
  {
    coachMessage:
      "Warm tone and friendly greeting. You made your partner comfortable in the first 30 seconds.",
    clarityScore: 93,
    clarityNote: "Natural and welcoming!",
  },
  {
    coachMessage:
      "Your explanation of web accessibility was well structured: problem, example, then solution.",
    clarityScore: 88,
    clarityNote: "Logical and easy to follow.",
  },
];

export default function AiFeedbackLog() {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const id = setInterval(() => {
      setIndex((prev) => (prev + 1) % feedbacks.length);
    }, 8000);

    return () => clearInterval(id);
  }, []);

  const data = feedbacks[index];

  return (
    <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 rounded-3xl border border-slate-200 bg-white p-10 shadow-lg lg:grid-cols-2">
      <div>
        <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-cyan-600">
          Why SyncTalk?
        </p>
        <h2 className="mb-4 text-3xl font-bold text-slate-900">
          Engineered for authentic human depth.
        </h2>
        <p className="mb-6 text-slate-600">
          Traditional social networks are cluttered with noise and endless
          feeds. SyncTalk brings back the intimacy of voice and genuine human
          dialogue.
        </p>
        <FeatureList items={items} />
      </div>

      <SyncTalkFeedback data={data} />
    </div>
  );
}

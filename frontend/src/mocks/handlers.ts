import { http, HttpResponse, delay } from "msw";
import type { Feedback } from "../types/feedback";

const feedbacks: Feedback[] = [
  { coachMessage: "Great pacing and active listening demonstrated during your session on Quantum Computing.", clarityScore: 94, clarityNote: "Exceptional articulation!" },
  { coachMessage: "You asked thoughtful follow-up questions about startup funding. Try pausing a little longer before answering.", clarityScore: 86, clarityNote: "Clear and confident." },
  { coachMessage: "Strong storytelling when you described your first coding project. Your examples kept the conversation lively.", clarityScore: 91, clarityNote: "Very engaging delivery!" },
  { coachMessage: "You spoke quickly when explaining machine learning. Slowing down would help your partner follow the ideas.", clarityScore: 72, clarityNote: "Good ideas, pace needs work." },
  { coachMessage: "Excellent balance between talking and listening. You gave your partner space to share their opinion on climate tech.", clarityScore: 89, clarityNote: "Well balanced conversation." },
  { coachMessage: "You used many filler words (um, like) while discussing game design. Short pauses can replace them.", clarityScore: 68, clarityNote: "Room to improve." },
  { coachMessage: "Warm tone and friendly greeting. You made your partner comfortable in the first 30 seconds.", clarityScore: 93, clarityNote: "Natural and welcoming!" },
  { coachMessage: "Your explanation of web accessibility was well structured: problem, example, then solution.", clarityScore: 88, clarityNote: "Logical and easy to follow." },
];

let lastIndex = -1;

function pickFeedback(): Feedback {
  let i: number;
  do {
    i = Math.floor(Math.random() * feedbacks.length);
  } while (i === lastIndex);
  lastIndex = i;
  return feedbacks[i];
}

export const handlers = [
  http.get("/api/ai-feedback", async () => {
    await delay(300);
    return HttpResponse.json(pickFeedback());
  }),
];
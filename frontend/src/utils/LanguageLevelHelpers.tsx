import type { LanguagesDTO } from "../types/languagesDTO";

export type LanguageOption = LanguagesDTO;

export type Level = {
  id: string;
  title: string;
  description: string;
  titleColor: string;
  activeBorder: string;
  activeCheck: string;
};

export const LEVELS: Level[] = [
  {
    id: "beginner",
    title: "Beginner",
    description: "I know basic words and simple sentences.",
    titleColor: "text-orange-500",
    activeBorder: "border-orange-500",
    activeCheck: "border-orange-500 bg-orange-500",
  },
  {
    id: "intermediate",
    title: "Intermediate",
    description: "I can talk about daily topics, but I make mistakes.",
    titleColor: "text-green-500",
    activeBorder: "border-green-500",
    activeCheck: "border-green-500 bg-green-500",
  },
  {
    id: "advanced",
    title: "Advanced",
    description: "I speak fluently and understand most things.",
    titleColor: "text-blue-500",
    activeBorder: "border-blue-500",
    activeCheck: "border-blue-500 bg-blue-500",
  },
];

export function CheckIcon({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}>
      <path d="M4 10.5l4 4 8-9" />
    </svg>
  );
}
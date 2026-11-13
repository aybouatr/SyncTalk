export const CONVERSATION_TOPICS = [
    // Getting to know each other
    "Describe your hometown and what you love about it.",
    "What does a typical day look like for you?",
    "Tell me about your family or the people closest to you.",
    "What's a hobby you could talk about for an hour?",
    "What are you studying or working on right now?",

    // Food & culture
    "What's your favorite dish, and how is it made?",
    "What's a tradition from your country that visitors should know about?",
    "Describe a festival or holiday you enjoy the most.",
    "What food would you never eat again, and why?",

    // Travel
    "Where was the best trip you've ever taken?",
    "If you could live in any country for a year, where would it be?",
    "What's the most unusual place you've visited?",
    "Plan a perfect weekend in your city for a tourist.",

    // Entertainment
    "What's the last movie or series you watched? Would you recommend it?",
    "What kind of music do you listen to when you're studying?",
    "Describe a book, game, or video that changed how you think.",
    "Who is a person you admire, and why?",

    // Technology & future
    "Do you think AI will change the way people learn languages?",
    "What app or tool could you not live without?",
    "How do you think your city will look in 20 years?",
    "Is social media making life better or worse?",

    // Opinions & fun
    "Is it better to live in a big city or a small town?",
    "Would you rather be able to speak every language or play every instrument?",
    "What's a skill you wish you had learned earlier?",
    "What would you do with a free day and no obligations?",
    "If you could have dinner with anyone from history, who would it be?",

    // Language learning itself
    "Why did you start learning this language?",
    "What's the hardest part of this language for you?",
    "What's a word or expression from your language that's hard to translate?",
    "What's your funniest language-learning mistake?",
] as const

export function pickRandomTopic(exclude?: string): string {
    const pool = CONVERSATION_TOPICS.filter((t) => t !== exclude)
    return pool[Math.floor(Math.random() * pool.length)]
}
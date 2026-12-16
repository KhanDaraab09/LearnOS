export interface DailyQuote {
  title: string;
  body: string;
  tag: string;
}

export const DAILY_QUOTES: DailyQuote[] = [
  {
    title: "Progress over perfection.",
    body: "Small, consistent steps lead to meaningful mastery.",
    tag: "Mindset",
  },
  {
    title: "Think in systems, not snippets.",
    body: "Understanding why a pattern works beats memorizing ten solutions.",
    tag: "Architecture",
  },
  {
    title: "Clarity under pressure wins.",
    body: "Explain your tradeoffs out loud before writing the first line.",
    tag: "InterviewIQ",
  },
  {
    title: "Debug with curiosity.",
    body: "Every tricky edge case today becomes intuition tomorrow.",
    tag: "Craft",
  },
  {
    title: "Momentum compounds daily.",
    body: "Twenty focused minutes beats three hours of procrastination.",
    tag: "Consistency",
  },
  {
    title: "Depth beats rush.",
    body: "Pause to trace the data flow; speed follows true understanding.",
    tag: "Mastery",
  },
  {
    title: "Ask sharper questions.",
    body: "Great engineers narrow ambiguity before jumping into code.",
    tag: "Problem Solving",
  },
  {
    title: "Own the fundamentals.",
    body: "Frameworks evolve fast, but strong core concepts stay forever.",
    tag: "Foundations",
  },
  {
    title: "Turn feedback into fuel.",
    body: "Each rubric insight shows the exact lever that raises your bar.",
    tag: "Growth",
  },
  {
    title: "Build to understand.",
    body: "Reading teaches concepts; implementing them locks them in.",
    tag: "Practice",
  },
  {
    title: "Keep code simple & honest.",
    body: "Clear naming and small helpers scale better than clever tricks.",
    tag: "Clean Code",
  },
  {
    title: "Embrace hard problems.",
    body: "Struggle is the exact moment neural pathways grow stronger.",
    tag: "Focus",
  },
  {
    title: "Teach what you learn.",
    body: "If you can explain an algorithm cleanly, you truly own it.",
    tag: "Recall",
  },
  {
    title: "Design for failure first.",
    body: "Resilient systems assume latency, retries, and edge cases.",
    tag: "Reliability",
  },
  {
    title: "Stay one commit ahead.",
    body: "Win today's study block and let tomorrow take care of itself.",
    tag: "Habit",
  },
  {
    title: "Measure, then optimize.",
    body: "Spot the real bottleneck before rewriting working logic.",
    tag: "Performance",
  },
  {
    title: "Stay calm when stuck.",
    body: "Break an intimidating question into three small, testable pieces.",
    tag: "Composure",
  },
  {
    title: "Your voice matters too.",
    body: "Strong communication turns good technical skills into leadership.",
    tag: "Presence",
  },
  {
    title: "Revisit yesterday's notes.",
    body: "Spaced repetition turns short-term recall into lasting instinct.",
    tag: "Retention",
  },
  {
    title: "Ship, review, refine.",
    body: "Iteration is the secret engine behind every standout engineer.",
    tag: "Execution",
  },
  {
    title: "Show up for future you.",
    body: "Every session completed now makes your next interview feel natural.",
    tag: "Confidence",
  },
];

export function getLocalDateKey(date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function getDailyQuoteIndex(date = new Date()): number {
  const dayNumber = Math.floor(
    new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime() /
      86_400_000
  );
  const total = DAILY_QUOTES.length;
  return ((dayNumber % total) + total) % total;
}

export function getDailyQuote(offset = 0, date = new Date()): DailyQuote {
  const total = DAILY_QUOTES.length;
  const idx = (((getDailyQuoteIndex(date) + offset) % total) + total) % total;
  return DAILY_QUOTES[idx];
}

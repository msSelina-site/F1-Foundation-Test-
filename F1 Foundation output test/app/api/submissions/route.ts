import { env } from "cloudflare:workers";

const autoAnswers: Record<number, string> = {
  0: "common", 1: "proper", 2: "proper", 3: "common", 4: "proper",
  10: "she", 11: "me", 12: "they", 13: "his", 14: "mine",
  15: "herself", 16: "us", 17: "its", 18: "theirs", 19: "ourselves",
  20: "i", 21: "us", 22: "his", 23: "hers", 24: "themselves",
  25: "them", 26: "we", 27: "its", 28: "ours", 29: "myself",
  30: "at", 31: "in", 32: "on", 33: "in", 34: "on",
  35: "in", 36: "on", 37: "at", 38: "in", 39: "on",
  40: "penang", 41: "she", 42: "them", 43: "my", 44: "his",
  45: "ourselves", 46: "in", 47: "at", 48: "on", 49: "on",
};

function clean(value: string) {
  return value.trim().toLowerCase().replace(/[.!?]+$/g, "").replace(/\s+/g, " ");
}

function weaknessList(scores: Record<string, number>) {
  const labels: Record<string, string> = {
    AAuto: "Common & Proper Nouns",
    B: "Pronouns · Recognition",
    C: "Pronouns · Application",
    D: "Prepositions of Time & Place",
    E: "Grammar Error Correction",
  };
  return Object.entries(scores)
    .filter(([key, value]) => value < (key === "AAuto" ? 4 : 7))
    .map(([key]) => labels[key]);
}

export async function POST(request: Request) {
  const body = await request.json() as {
    name?: unknown; studentClass?: unknown; answers?: unknown;
    durationSeconds?: unknown; submittedByTimer?: unknown;
  };
  const name = String(body.name ?? "").trim();
  const studentClass = String(body.studentClass ?? "").trim();
  const answers = Array.isArray(body.answers) ? body.answers.map(value => String(value ?? "").trim()) : [];
  const durationSeconds = Math.max(0, Math.min(1200, Number(body.durationSeconds) || 0));
  if (!name || !studentClass || name.length > 80 || studentClass.length > 40 || answers.length !== 50 || answers.some(value => !value)) {
    return Response.json({ error: "Please complete all 50 questions before submitting." }, { status: 400 });
  }

  const correctIndexes = Object.keys(autoAnswers).map(Number).filter(index => clean(answers[index]) === autoAnswers[index]);
  const scoreFor = (start: number, end: number) => correctIndexes.filter(index => index >= start && index <= end).length;
  const sectionScores = {
    AAuto: scoreFor(0, 4),
    B: scoreFor(10, 19),
    C: scoreFor(20, 29),
    D: scoreFor(30, 39),
    E: scoreFor(40, 49),
  };
  const autoScore = Object.values(sectionScores).reduce((sum, value) => sum + value, 0);
  const weaknesses = weaknessList(sectionScores);

  const result = await env.DB.prepare(`
    INSERT INTO grammar_submissions
      (name, student_class, answers, auto_score, final_score, section_scores, weaknesses, review_status, duration_seconds, submitted_by_timer)
    VALUES (?, ?, ?, ?, NULL, ?, ?, 'pending', ?, ?)
  `).bind(
    name, studentClass, JSON.stringify(answers), autoScore,
    JSON.stringify(sectionScores), JSON.stringify(weaknesses), durationSeconds,
    body.submittedByTimer ? 1 : 0,
  ).run();

  return Response.json({
    id: result.meta.last_row_id,
    autoScore,
    autoTotal: 45,
    pendingReview: 5,
    sectionScores,
    weaknesses,
    reviewStatus: "pending",
  });
}

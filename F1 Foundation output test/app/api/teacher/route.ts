import { env } from "cloudflare:workers";

type Row = {
  id: number; name: string; student_class: string; answers: string;
  auto_score: number; final_score: number | null; section_scores: string;
  weaknesses: string; review_status: string; duration_seconds: number;
  submitted_by_timer: number; created_at: string; reviewed_at: string | null;
};

function authorised(request: Request) {
  const pin = request.headers.get("x-teacher-pin");
  return Boolean(pin && env.TEACHER_PIN && pin === env.TEACHER_PIN);
}

function mapRow(row: Row) {
  return {
    id: row.id, name: row.name, studentClass: row.student_class,
    answers: JSON.parse(row.answers), autoScore: row.auto_score,
    finalScore: row.final_score, sectionScores: JSON.parse(row.section_scores),
    weaknesses: JSON.parse(row.weaknesses), reviewStatus: row.review_status,
    durationSeconds: row.duration_seconds, submittedByTimer: Boolean(row.submitted_by_timer),
    createdAt: row.created_at, reviewedAt: row.reviewed_at,
  };
}

export async function GET(request: Request) {
  if (!authorised(request)) return Response.json({ error: "Incorrect Teacher PIN." }, { status: 401 });
  const result = await env.DB.prepare(`
    SELECT id, name, student_class, answers, auto_score, final_score, section_scores,
           weaknesses, review_status, duration_seconds, submitted_by_timer, created_at, reviewed_at
    FROM grammar_submissions ORDER BY created_at DESC, id DESC LIMIT 1000
  `).all<Row>();
  return Response.json({ submissions: result.results.map(mapRow) }, { headers: { "cache-control": "no-store" } });
}

export async function PATCH(request: Request) {
  if (!authorised(request)) return Response.json({ error: "Incorrect Teacher PIN." }, { status: 401 });
  const body = await request.json() as { id?: unknown; openMarks?: unknown };
  const id = Number(body.id);
  const openMarks = Array.isArray(body.openMarks) ? body.openMarks.map(Boolean) : [];
  if (!Number.isInteger(id) || id < 1 || openMarks.length !== 5) {
    return Response.json({ error: "Invalid review." }, { status: 400 });
  }
  const row = await env.DB.prepare("SELECT auto_score, section_scores FROM grammar_submissions WHERE id = ?").bind(id).first<{ auto_score: number; section_scores: string }>();
  if (!row) return Response.json({ error: "Submission not found." }, { status: 404 });
  const openScore = openMarks.filter(Boolean).length;
  const finalScore = row.auto_score + openScore;
  const scores = JSON.parse(row.section_scores) as Record<string, number>;
  const finalSectionScores = { ...scores, A: scores.AAuto + openScore };
  const labels: Record<string, string> = {
    A: "Common & Proper Nouns", B: "Pronouns · Recognition", C: "Pronouns · Application",
    D: "Prepositions of Time & Place", E: "Grammar Error Correction",
  };
  const weaknesses = Object.entries(finalSectionScores)
    .filter(([key, value]) => key !== "AAuto" && value < 7)
    .map(([key]) => labels[key]);

  await env.DB.prepare(`
    UPDATE grammar_submissions
    SET final_score = ?, section_scores = ?, weaknesses = ?, review_status = 'reviewed', reviewed_at = CURRENT_TIMESTAMP
    WHERE id = ?
  `).bind(finalScore, JSON.stringify(finalSectionScores), JSON.stringify(weaknesses), id).run();
  return Response.json({ finalScore, sectionScores: finalSectionScores, weaknesses, reviewStatus: "reviewed" });
}

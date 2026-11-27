"use client";

import { FormEvent, useMemo, useState } from "react";
import { questions } from "../questions";

type Submission = {
  id: number; name: string; studentClass: string; answers: string[];
  autoScore: number; finalScore: number | null; sectionScores: Record<string, number>;
  weaknesses: string[]; reviewStatus: string; durationSeconds: number;
  submittedByTimer: boolean; createdAt: string; reviewedAt: string | null;
};

function Brand() {
  return <div className="brand"><img className="brand-logo" src="/gaoyang-logo.png" alt="高阳教育学院 Logo" /><div><strong>e-Creative</strong><span>Education · 高阳教育学院</span></div></div>;
}

function escapeHtml(value: unknown) {
  return String(value ?? "").replace(/[&<>"']/g, character => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[character] || character));
}

export default function TeacherPage() {
  const [pin, setPin] = useState("");
  const [rows, setRows] = useState<Submission[]>([]);
  const [loggedIn, setLoggedIn] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState<number | null>(null);
  const [marks, setMarks] = useState<Record<number, boolean[]>>({});
  const [saving, setSaving] = useState<number | null>(null);

  const stats = useMemo(() => {
    const reviewed = rows.filter(row => row.finalScore !== null);
    const scores = rows.map(row => row.finalScore ?? row.autoScore);
    return {
      total: rows.length,
      pending: rows.filter(row => row.reviewStatus === "pending").length,
      reviewed: reviewed.length,
      average: scores.length ? (scores.reduce((sum, score) => sum + score, 0) / scores.length).toFixed(1) : "—",
    };
  }, [rows]);

  const weaknessData = useMemo(() => {
    const labels = ["Common & Proper Nouns", "Pronouns · Recognition", "Pronouns · Application", "Prepositions of Time & Place", "Grammar Error Correction"];
    return labels.map(label => ({ label, count: rows.filter(row => row.weaknesses.includes(label)).length }))
      .sort((a, b) => b.count - a.count);
  }, [rows]);

  async function login(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/teacher", { headers: { "x-teacher-pin": pin }, cache: "no-store" });
      const data = await response.json() as { submissions?: Submission[]; error?: string };
      if (!response.ok) throw new Error(data.error || "Unable to open Teacher Mode.");
      setRows(data.submissions || []);
      setLoggedIn(true);
    } catch (loginError) {
      setError(loginError instanceof Error ? loginError.message : "Unable to open Teacher Mode.");
    } finally {
      setLoading(false);
    }
  }

  function openRow(row: Submission) {
    setOpen(current => current === row.id ? null : row.id);
    if (!marks[row.id]) setMarks(current => ({ ...current, [row.id]: [false, false, false, false, false] }));
  }

  async function saveReview(row: Submission) {
    const openMarks = marks[row.id] || [false, false, false, false, false];
    setSaving(row.id);
    setError("");
    try {
      const response = await fetch("/api/teacher", {
        method: "PATCH",
        headers: { "content-type": "application/json", "x-teacher-pin": pin },
        body: JSON.stringify({ id: row.id, openMarks }),
      });
      const data = await response.json() as Partial<Submission> & { error?: string };
      if (!response.ok) throw new Error(data.error || "Unable to save this review.");
      setRows(current => current.map(item => item.id === row.id ? { ...item, ...data } : item));
    } catch (reviewError) {
      setError(reviewError instanceof Error ? reviewError.message : "Unable to save this review.");
    } finally {
      setSaving(null);
    }
  }

  function exportExcel() {
    const headers = ["Student", "Class", "Submitted", "Time Used", "Auto Score /45", "Final Score /50", "Review Status", "Weaknesses", ...questions.map(question => "Q" + question.id)];
    const bodyRows = rows.map(row => [
      row.name, row.studentClass, new Date(row.createdAt + "Z").toLocaleString("en-MY"),
      Math.floor(row.durationSeconds / 60) + "m " + (row.durationSeconds % 60) + "s",
      row.autoScore, row.finalScore ?? "Pending", row.reviewStatus, row.weaknesses.join("; "), ...row.answers,
    ]);
    const table = "<table><thead><tr>" + headers.map(value => "<th>" + escapeHtml(value) + "</th>").join("") +
      "</tr></thead><tbody>" + bodyRows.map(values => "<tr>" + values.map(value => "<td>" + escapeHtml(value) + "</td>").join("") + "</tr>").join("") + "</tbody></table>";
    const html = "<html><head><meta charset='utf-8'></head><body>" + table + "</body></html>";
    const blob = new Blob(["\ufeff", html], { type: "application/vnd.ms-excel;charset=utf-8" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "Gaoyang_Grammar_Output_Test_Results.xls";
    link.click();
    URL.revokeObjectURL(link.href);
  }

  if (!loggedIn) {
    return <main className="teacher-shell"><div className="login-wrap"><section className="login-card">
      <Brand />
      <p className="eyebrow" style={{ marginTop: 28 }}>TEACHER MODE</p>
      <h1>Results backstage</h1>
      <p>Sign in with the independent Teacher PIN to review open-ended answers, analyse weaknesses and export results.</p>
      <form onSubmit={login}>
        <label>Teacher PIN<input type="password" value={pin} onChange={e => setPin(e.target.value)} placeholder="••••••••" required /></label>
        {error && <div className="form-error" style={{ position: "static", marginTop: 12 }}>{error}</div>}
        <button className="primary-button" disabled={loading}>{loading ? "Opening…" : "Open Teacher Mode"} <span>→</span></button>
      </form>
      <a className="back-link" href="/">← Back to student test</a>
    </section></div></main>;
  }

  return <main className="teacher-shell">
    <header className="teacher-top">
      <div><Brand /><p className="eyebrow" style={{ marginTop: 22, marginBottom: 6 }}>TEACHER MODE</p><h1>Grammar Results</h1><p>Automatic marking + open-answer review</p></div>
      <div className="teacher-actions"><a href="/">Student view</a><button className="export" onClick={exportExcel}>Export Excel</button></div>
    </header>
    <section className="stat-grid">
      <article className="stat-card"><span>Total submissions</span><strong>{stats.total}</strong></article>
      <article className="stat-card warn"><span>Awaiting review</span><strong>{stats.pending}</strong></article>
      <article className="stat-card good"><span>Reviewed</span><strong>{stats.reviewed}</strong></article>
      <article className="stat-card"><span>Current average</span><strong>{stats.average}</strong></article>
    </section>
    {error && <div className="form-error" style={{ position: "static", marginBottom: 15 }}>{error}</div>}
    <section className="dashboard-grid">
      <div className="panel">
        <header className="panel-head"><h2>Student submissions</h2><span>Newest first</span></header>
        <div className="result-table">
          {!rows.length ? <div className="empty-state">No student submissions yet.</div> : rows.map(row => <article className="result-row" key={row.id}>
            <button className="result-summary" onClick={() => openRow(row)}>
              <div className="student-cell"><b>{row.name}</b><small>{row.studentClass}</small></div>
              <span>{new Date(row.createdAt + "Z").toLocaleString("en-MY", { dateStyle: "medium", timeStyle: "short" })}</span>
              <b className={"score-pill " + (row.finalScore === null ? "pending" : "")}>{row.finalScore === null ? row.autoScore + "/45" : row.finalScore + "/50"}</b>
              <span className="status-pill">{row.reviewStatus === "pending" ? "Needs review" : "Reviewed"}</span>
              <b>{open === row.id ? "−" : "+"}</b>
            </button>
            {open === row.id && <div className="result-details">
              <div className="review-title"><h3>Section A · Open-answer review</h3><span className="score-pill pending">5 marks</span></div>
              <div className="open-review">
                {[5, 6, 7, 8, 9].map((answerIndex, markIndex) => <div className="review-item" key={answerIndex}>
                  <div><p>Q{answerIndex + 1}. {questions[answerIndex].prompt}</p><small>{questions[answerIndex].hint}</small><em><b>Student:</b> {row.answers[answerIndex]}</em></div>
                  <label className="mark-toggle"><input type="checkbox" checked={(marks[row.id] || [])[markIndex] || false} onChange={e => setMarks(current => ({ ...current, [row.id]: (current[row.id] || [false, false, false, false, false]).map((value, index) => index === markIndex ? e.target.checked : value) }))} /> Award 1 mark</label>
                </div>)}
              </div>
              <button className="save-review" disabled={saving === row.id} onClick={() => saveReview(row)}>{saving === row.id ? "Saving…" : row.reviewStatus === "reviewed" ? "Update final score" : "Save review & finalise"}</button>
              <details className="all-answers"><summary>View all 50 answers</summary><ol>{row.answers.map((answer, index) => <li key={index}><b>Q{index + 1}:</b> {answer}</li>)}</ol></details>
            </div>}
          </article>)}
        </div>
      </div>
      <aside className="panel">
        <header className="panel-head"><h2>Weakness analysis</h2><span>Class overview</span></header>
        <div className="weak-list">
          {weaknessData.map(item => {
            const percentage = rows.length ? Math.round(item.count / rows.length * 100) : 0;
            return <div className="weak-item" key={item.label}><div className="weak-label"><span>{item.label}</span><b>{item.count} · {percentage}%</b></div><div className="weak-track"><span style={{ width: percentage + "%" }} /></div></div>;
          })}
        </div>
      </aside>
    </section>
  </main>;
}

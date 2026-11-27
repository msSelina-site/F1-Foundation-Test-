"use client";

import { FormEvent, useEffect, useMemo, useRef, useState } from "react";
import { questions, sectionInfo } from "./questions";

type Result = {
  id: number; autoScore: number; autoTotal: number; pendingReview: number;
  sectionScores: Record<string, number>; weaknesses: string[]; reviewStatus: string;
};

function Brand() {
  return <div className="brand" aria-label="高阳教育学院">
    <img className="brand-logo" src="/gaoyang-logo.png" alt="高阳教育学院 Logo" />
    <div><strong>e-Creative</strong><span>Education · 高阳教育学院</span></div>
  </div>;
}

function formatTime(seconds: number) {
  const minutes = Math.floor(seconds / 60);
  return String(minutes).padStart(2, "0") + ":" + String(seconds % 60).padStart(2, "0");
}

export default function Quiz() {
  const [identity, setIdentity] = useState({ name: "", studentClass: "" });
  const [started, setStarted] = useState(false);
  const [answers, setAnswers] = useState<string[]>(Array(50).fill(""));
  const [remaining, setRemaining] = useState(1200);
  const [deadline, setDeadline] = useState(0);
  const [sending, setSending] = useState(false);
  const [result, setResult] = useState<Result | null>(null);
  const [error, setError] = useState("");
  const [submittedByTimer, setSubmittedByTimer] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  const answered = useMemo(() => answers.filter(Boolean).length, [answers]);

  useEffect(() => {
    if (!started || result || !deadline) return;
    const tick = () => {
      const next = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
      setRemaining(next);
      if (next === 0 && !sending) {
        setSubmittedByTimer(true);
        setTimeout(() => formRef.current?.requestSubmit(), 0);
      }
    };
    tick();
    const timer = window.setInterval(tick, 1000);
    return () => window.clearInterval(timer);
  }, [started, result, deadline, sending]);

  function begin(e: FormEvent) {
    e.preventDefault();
    if (!identity.name.trim() || !identity.studentClass.trim()) return;
    setDeadline(Date.now() + 1200 * 1000);
    setStarted(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function changeAnswer(index: number, value: string) {
    setAnswers(current => current.map((answer, itemIndex) => itemIndex === index ? value : answer));
  }

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (sending || result) return;
    const firstMissing = answers.findIndex(answer => !answer.trim());
    if (firstMissing >= 0) {
      setError("Please complete Question " + (firstMissing + 1) + " before submitting.");
      document.getElementById("q-" + (firstMissing + 1))?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    setSending(true);
    setError("");
    try {
      const response = await fetch("/api/submissions", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          ...identity, answers,
          durationSeconds: 1200 - remaining,
          submittedByTimer,
        }),
      });
      const data = await response.json() as Result & { error?: string };
      if (!response.ok) throw new Error(data.error || "Unable to submit the test.");
      setResult(data);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "Unable to submit the test.");
    } finally {
      setSending(false);
    }
  }

  if (result) {
    return <main className="site-shell">
      <header className="topbar"><Brand /><a className="teacher-link" href="/teacher">Teacher Mode</a></header>
      <section className="result-hero">
        <div className="result-check">✓</div>
        <p className="eyebrow">TEST SUBMITTED</p>
        <h1>Well done, {identity.name}!</h1>
        <p className="result-score"><strong>{result.autoScore}</strong><span>/ 45 auto-marked</span></p>
        <div className="review-notice"><b>5 marks are awaiting teacher review.</b><span>Your final score will be out of 50 after Section A, Questions 6–10 are checked.</span></div>
      </section>
      <section className="result-grid">
        {(["A", "B", "C", "D", "E"] as const).map(section => {
          const score = section === "A" ? result.sectionScores.AAuto : result.sectionScores[section];
          const total = section === "A" ? 5 : 10;
          return <article className="result-card" key={section}>
            <span className="section-letter" style={{ background: sectionInfo[section].accent }}>{section}</span>
            <div><b>{sectionInfo[section].title}</b><small>{section === "A" ? "Auto-marked part · +5 pending" : sectionInfo[section].subtitle}</small></div>
            <strong>{score}/{total}</strong>
          </article>;
        })}
      </section>
      <section className="next-card">
        <h2>What happens next?</h2>
        <p>Your teacher will review the five open-ended sentences. The final result and weakness analysis are stored safely in Teacher Mode.</p>
        <button className="secondary-button" onClick={() => location.reload()}>Start a new attempt</button>
      </section>
    </main>;
  }

  if (!started) {
    return <main className="site-shell">
      <header className="topbar"><Brand /><a className="teacher-link" href="/teacher">Teacher Mode</a></header>
      <section className="welcome">
        <div className="welcome-copy">
          <p className="eyebrow">F1 FOUNDATION · NOVEMBER 2026</p>
          <h1>Online Grammar<br /><span>Output Test</span></h1>
          <p className="lead">A focused grammar check designed to show what you know — and what to strengthen next.</p>
          <div className="test-facts">
            <div><strong>20</strong><span>minutes</span></div>
            <div><strong>50</strong><span>questions</span></div>
            <div><strong>50</strong><span>marks</span></div>
          </div>
          <div className="promise">Be the Change <i>·</i> Be a Better Me</div>
        </div>
        <form className="start-card" onSubmit={begin}>
          <div className="start-icon">Aa</div>
          <h2>Ready to begin?</h2>
          <p>The timer starts after you press the button. Complete every question before time runs out.</p>
          <label>Student name<input value={identity.name} onChange={e => setIdentity({ ...identity, name: e.target.value })} placeholder="Enter full name" maxLength={80} required /></label>
          <label>Class<input value={identity.studentClass} onChange={e => setIdentity({ ...identity, studentClass: e.target.value })} placeholder="e.g. F1 Foundation" maxLength={40} required /></label>
          <button className="primary-button">Start 20-minute test <span>→</span></button>
          <small>Do not refresh the page after starting.</small>
        </form>
      </section>
      <section className="section-preview">
        {Object.entries(sectionInfo).map(([letter, info]) => <div key={letter}><span style={{ color: info.accent }}>{letter}</span><b>{info.title}</b><small>10 marks</small></div>)}
      </section>
    </main>;
  }

  return <main className="exam-page">
    <header className="exam-header">
      <Brand />
      <div className="exam-progress">
        <div><span style={{ width: (answered / 50 * 100) + "%" }} /></div>
        <small>{answered}/50 answered</small>
      </div>
      <div className={"timer " + (remaining <= 300 ? "urgent" : "")}><span>TIME LEFT</span><strong>{formatTime(remaining)}</strong></div>
    </header>
    <nav className="section-nav">
      {(["A", "B", "C", "D", "E"] as const).map(letter => <a key={letter} href={"#section-" + letter} style={{ borderColor: sectionInfo[letter].accent }}><b>{letter}</b><span>{sectionInfo[letter].title}</span></a>)}
    </nav>
    <form ref={formRef} onSubmit={submit} className="exam-form">
      {(["A", "B", "C", "D", "E"] as const).map(letter => {
        const sectionQuestions = questions.filter(question => question.section === letter);
        return <section className="exam-section" id={"section-" + letter} key={letter}>
          <header style={{ "--accent": sectionInfo[letter].accent } as React.CSSProperties}>
            <span>{letter}</span><div><p>SECTION {letter} · 10 MARKS</p><h2>{sectionInfo[letter].title}</h2><small>{sectionInfo[letter].subtitle}</small></div>
            {letter === "A" && <em>Q6–10 teacher review</em>}
          </header>
          <div className="question-list">
            {sectionQuestions.map(question => {
              const index = question.id - 1;
              return <article className={"question-card " + (answers[index] ? "answered" : "")} id={"q-" + question.id} key={question.id}>
                <div className="question-number">{String(question.id).padStart(2, "0")}</div>
                <div className="question-content">
                  <p>{question.prompt}</p>
                  {question.hint && <small>{question.hint}</small>}
                  {question.choices ? <div className="choice-row">
                    {question.choices.map(choice => <label className={answers[index] === choice ? "selected" : ""} key={choice}>
                      <input type="radio" name={"q" + question.id} value={choice} checked={answers[index] === choice} onChange={() => changeAnswer(index, choice)} />
                      <span>{choice}</span>
                    </label>)}
                  </div> : question.openReview ? <textarea rows={2} value={answers[index]} onChange={e => changeAnswer(index, e.target.value)} placeholder="Rewrite the complete sentence…" maxLength={240} /> :
                  <input className="short-answer" value={answers[index]} onChange={e => changeAnswer(index, e.target.value)} placeholder="Type your answer" maxLength={60} />}
                </div>
              </article>;
            })}
          </div>
        </section>;
      })}
      {error && <div className="form-error">{error}</div>}
      <section className="submit-panel">
        <div><b>{answered}/50 completed</b><span>Check your answers before submitting.</span></div>
        <button className="primary-button" disabled={sending}>{sending ? "Submitting…" : "Submit test & check score"} <span>→</span></button>
      </section>
    </form>
  </main>;
}

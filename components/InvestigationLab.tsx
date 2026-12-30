"use client";

import Link from "next/link";
import {
  ArrowRight, ArrowUpRight, Check, CircleCheck, CircleMinus, FileText,
  Landmark, Mail, Network, ReceiptText, RotateCcw, Wallet,
} from "lucide-react";
import { useRef, useState } from "react";
import { assess, cases, type CaseFile } from "@/data/investigationCases";
import type { Review } from "@/lib/portfolioAssistant";
import styles from "./Interactive.module.css";

function Evidence({ file, selected, select }: { file: CaseFile; selected: number; select: (i: number) => void }) {
  const item = file.exhibits[selected];
  const trailIcons = [Landmark, Wallet, file.reference === "01" ? Landmark : Wallet];
  return (
    <section className={styles.evidence} aria-label="Case evidence">
      <div className={styles.map}>
        <span className={styles.kicker}>Payment trail</span>
        <ol aria-label="Recorded transfers">
          {file.trail.map((label, i) => {
            const Icon = trailIcons[i];
            return (
              <li key={label}>
                <span><Icon size={21} aria-hidden="true" /></span>
                {label}
              </li>
            );
          })}
        </ol>
      </div>
      <div role="group" className={styles.tabs} aria-label="Inspect a record">
        {file.exhibits.map((record, i) => {
          const Icon = i === 0 ? FileText : i === 2 ? Network : file.reference === "01" ? Mail : ReceiptText;
          return (
            <button key={record.name} aria-pressed={i === selected} onClick={() => select(i)} aria-controls="record">
              <Icon size={16} aria-hidden="true" />{record.name}
            </button>
          );
        })}
      </div>
      <div className={styles.record} id="record" aria-live="polite" aria-atomic="true">
        <h3>{item.heading}<time>{item.time}</time></h3>
        <dl>{item.rows.map(([label, value]) => (
          <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
        ))}</dl>
        <p>{item.note}</p>
      </div>
    </section>
  );
}

function Debrief({ index, answers, enabled, next, reset }: {
  index: number; answers: number[]; enabled: boolean; next: () => void; reset: () => void;
}) {
  const file = cases[index];
  const results = assess(file, answers);
  const [finding, setFinding] = useState("");
  const [pending, setPending] = useState(false);
  const [feedback, setFeedback] = useState<Review>();
  const [error, setError] = useState(false);

  async function review() {
    if (pending) return;
    setPending(true);
    setError(false);
    try {
      const response = await fetch("/api/assistant", {
        method: "POST", headers: { "Content-Type": "application/json" }, credentials: "omit",
        body: JSON.stringify({ kind: "review", index, answers, finding }),
        signal: AbortSignal.timeout(16000),
      });
      if (!response.ok) throw new Error();
      setFeedback(await response.json());
    } catch {
      setError(true);
    } finally {
      setPending(false);
    }
  }

  return (
    <section className={styles.debrief} aria-label="Case review">
      <div>
        <span className={styles.kicker}>Case review</span>
        <h2>{results.filter(item => item.passed).length} of {results.length} correct</h2>
        <p>{file.takeaway}</p>
        <div className={styles.summary}>
          {results.map(item => (
            <details key={item.skill}>
              <summary>
                {item.passed ? <CircleCheck className={styles.good} size={18} /> : <CircleMinus className={styles.caution} size={18} />}
                {item.skill}<small>{item.passed ? "Correct" : "Review"}</small>
              </summary>
              <p>{item.reason}</p>
            </details>
          ))}
        </div>
      </div>
      <div className={styles.coach} data-clarity-mask="true">
        {enabled && !feedback && (
          <form onSubmit={event => { event.preventDefault(); void review(); }}>
            <label htmlFor="finding">What would you put in your report?</label>
            <textarea id="finding" rows={3} placeholder="Optional: summarise your finding in one sentence." maxLength={360}
              value={finding} onChange={event => setFinding(event.target.value)} disabled={pending} />
            <p>Only use this fictional case. Your choices and note will go to OpenAI for feedback.</p>
            <button className={styles.review} disabled={pending}>{pending ? "Reviewing…" : "Get AI feedback"}</button>
            {error && <p role="alert">Feedback unavailable. Your score is saved on this screen.</p>}
          </form>
        )}
        {feedback && <div role="status">
          <h3>{feedback.mode === "ai" ? "AI feedback" : "AI unavailable · Case notes"}</h3>
          <p>{feedback.note}</p>
        </div>}
        {!enabled && (
          <div>
            <h3>Investigator’s note</h3>
            <p>{results.find(r => !r.passed)?.reason || (index === 0
              ? "A careful report names the two wallets and the transfer times, then lists what remains unknown about the sender."
              : "A careful report lists each unique transaction once and distinguishes the approved refund from the later transfer.")}</p>
          </div>
        )}
        <Link href="/impact#crypto-investigations-training" className={styles.cross}>How Kayode taught this skill <ArrowUpRight size={16} /></Link>
        <div className={styles.labActions}>
          <button className="button-primary" onClick={next}>Next case <ArrowRight size={16} /></button>
          <button className={styles.reset} onClick={reset}><RotateCcw size={15} /> Retry</button>
        </div>
      </div>
    </section>
  );
}

export function InvestigationLab({ enabled }: { enabled: boolean }) {
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState(0);
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<number[]>([]);
  const heading = useRef<HTMLHeadingElement>(null);
  const prompt = useRef<HTMLHeadingElement>(null);
  const explanation = useRef<HTMLDivElement>(null);
  const file = cases[index];
  const decision = file.decisions[step];
  const picked = answers[step];
  const answered = picked !== undefined;
  const done = step === file.decisions.length;

  function open(next: number) {
    setIndex(next);
    setSelected(0);
    setStep(0);
    setAnswers([]);
    requestAnimationFrame(() => heading.current?.focus());
  }

  function choose(choice: number) {
    if (answered) return;
    setAnswers([...answers, choice]);
    requestAnimationFrame(() => explanation.current?.scrollIntoView({ block: "nearest" }));
  }

  function advance() {
    setStep(step + 1);
    setSelected(Math.min(step + 1, file.exhibits.length - 1));
    requestAnimationFrame(() => {
      if (step + 1 === file.decisions.length) {
        heading.current?.focus();
      } else {
        prompt.current?.focus({ preventScroll: true });
        document.getElementById("record")?.scrollIntoView({ block: "start" });
      }
    });
  }

  return (
    <div className={styles.lab}>
      <div className={styles.topline}>
        <h1>Investigation Lab</h1>
        <Link href="/ask">Ask Popeblack AI <ArrowUpRight size={16} /></Link>
      </div>
      <div className={styles.caseTitle}>
        <div>
          <span className={styles.kicker}>Case {file.reference} <i /> Fictional exercise</span>
          <h2 tabIndex={-1} ref={heading}>{file.title}</h2>
          <p>{file.brief}</p>
        </div>
        <div className={styles.caseSwitch} role="group" aria-label="Choose a case">
          {cases.map((item, i) => (
            <button key={item.reference} aria-pressed={i === index} aria-label={"Case " + item.reference + ": " + item.title}
              title={item.title} onClick={() => { if (i !== index) open(i); }}>{item.reference}</button>
          ))}
        </div>
      </div>
      {done ? (
        <Debrief index={index} enabled={enabled} answers={answers} next={() => open((index + 1) % cases.length)} reset={() => open(index)} />
      ) : (
        <div className={styles.desk}>
          <Evidence file={file} selected={selected} select={setSelected} />
          <section className={styles.decision} aria-label="Your decision">
            <div className={styles.progress}>
              <span className={styles.kicker}>Decision {step + 1} of {file.decisions.length}</span>
              <div aria-hidden="true">{file.decisions.map((d, i) => <i key={d.skill} data-on={i <= step} />)}</div>
            </div>
            <h3 ref={prompt} tabIndex={-1}>{decision.prompt}</h3>
            <div className={styles.options}>
              {decision.options.map((choice, i) => (
                <button key={choice} aria-disabled={answered} data-chosen={picked === i} data-answer={answered && decision.correct === i}
                  onClick={() => choose(i)}>
                  <span>{answered && decision.correct === i ? <Check size={16} aria-label="Correct answer" /> : "ABC"[i]}</span>{choice}
                </button>
              ))}
            </div>
            <div aria-live="polite">
              {answered ? (
                <div ref={explanation} className={styles.explanation}>
                  <strong className={picked === decision.correct ? styles.good : styles.caution}>
                    {picked === decision.correct ? "Correct." : "Not quite."}
                  </strong>{" "}{decision.reason}
                  <button className="button-primary" onClick={advance}>
                    {step === file.decisions.length - 1 ? "See case review" : "Next decision"} <ArrowRight size={16} />
                  </button>
                </div>
              ) : <p>Inspect the records, then choose one answer.</p>}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}

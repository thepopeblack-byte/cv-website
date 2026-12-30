"use client";

import Link from "next/link";
import { ArrowRight, ArrowUp, ArrowUpRight, Handshake, Landmark, RotateCcw, ScanSearch } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { profile } from "@/data/profile";
import type { Reply } from "@/lib/portfolioAssistant";
import styles from "./Interactive.module.css";

const starters = [
  { question: "How does Kayode trace a crypto payment?", Icon: ScanSearch },
  { question: "Which partnerships has he worked on?", Icon: Handshake },
  { question: "What did he teach on the RCMP course?", Icon: Landmark },
];

type Turn = { question: string; reply: Reply };

function Answer({ turn }: { turn: Turn }) {
  const { sources, mode, answer } = turn.reply;
  return (
    <div className={styles.answer}>
      <span className={styles.kicker}>{answer ? "AI answer" : mode === "ai" ? "AI-selected evidence" : "Portfolio search · No AI"}</span>
      {answer && <p>{answer}</p>}
      {!sources.length && (
        <p>I couldn’t find that in Kayode’s public work. Try a project name, or <Link href="/#contact">ask Kayode directly</Link>.</p>
      )}
      {sources.map(source => (
        <div key={source.id}>
          {!answer && <p>{source.text}</p>}
          <a href={source.href} target={source.href.startsWith("https:") ? "_blank" : undefined}
            rel="noopener noreferrer">{source.label} <ArrowUpRight size={15} aria-hidden="true" /></a>
        </div>
      ))}
    </div>
  );
}

export function AskPortfolio({ enabled }: { enabled: boolean }) {
  const [text, setText] = useState("");
  const [turns, setTurns] = useState<Turn[]>([]);
  const [pending, setPending] = useState("");
  const [error, setError] = useState(false);
  const input = useRef<HTMLTextAreaElement>(null);
  const latest = useRef<HTMLHeadingElement>(null);
  const current = turns.at(-1);
  const started = !!(current || pending);

  useEffect(() => {
    if (current && !pending) latest.current?.focus();
  }, [current, pending]);

  async function ask(value: string) {
    const question = value.trim();
    if (!question || pending) return;
    setPending(question);
    setText("");
    setError(false);
    try {
      const response = await fetch("/api/assistant", {
        method: "POST", headers: { "Content-Type": "application/json" }, credentials: "omit",
        body: JSON.stringify({ kind: "ask", question, useAI: enabled, previous: current?.reply.sources.map(item => item.id) }),
        signal: AbortSignal.timeout(16000),
      });
      if (!response.ok) throw new Error();
      const reply: Reply = await response.json();
      setTurns(items => [...items.slice(-5), { question, reply }]);
    } catch {
      setError(true);
      setText(question);
    } finally {
      setPending("");
    }
  }

  return (
    <section className={styles.ask} data-started={started} aria-labelledby="assistant-title" data-clarity-mask="true">
      <div className={styles.intro}>
        <svg className={styles.iris} viewBox="0 0 100 100" aria-hidden="true" fill="none" stroke="currentColor">
          {Array.from({ length: 18 }, (_, i) =>
            <ellipse key={i} cx="50" cy="50" rx="18" ry="44" transform={`rotate(${i * 10} 50 50)`} opacity={0.4 + i / 34} />
          )}
          <circle cx="50" cy="50" r="5" fill="currentColor" />
        </svg>
        <h1 id="assistant-title">Ask Popeblack <span>AI</span></h1>
        {!started && <p>Explore Kayode’s work, one question at a time. Every answer links back to the evidence.</p>}
        {started && <button className={styles.reset} disabled={!!pending} onClick={() => {
          setTurns([]); setText(""); setError(false); input.current?.focus();
        }}><RotateCcw size={15} aria-hidden="true" /> Start over</button>}
      </div>

      {turns.map((turn, i) => i === turns.length - 1 && !pending ? (
        <article className={styles.current} key={i}>
          <h2 tabIndex={-1} ref={latest}>{turn.question}</h2>
          <Answer turn={turn} />
        </article>
      ) : (
        <details className={styles.history} key={i}>
          <summary>{turn.question}</summary>
          <Answer turn={turn} />
        </details>
      ))}
      {pending && <div role="status" className={styles.current}>
        <h2>{pending}</h2><p>Checking Kayode’s public work…</p>
      </div>}
      <form className={styles.compose} onSubmit={event => { event.preventDefault(); void ask(text); }}>
        <textarea ref={input} aria-label="Question about Kayode’s work" placeholder={started ? "Ask another question…" : "What would you like to know?"}
          value={text} disabled={!!pending} rows={2} maxLength={360} onChange={event => setText(event.target.value)}
          onKeyDown={event => {
            if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
              event.preventDefault(); void ask(text);
            }
          }} />
        <button aria-label="Ask question" disabled={!text.trim() || !!pending}><ArrowUp size={22} /></button>
      </form>
      <p className={styles.notice}>{enabled ? "Questions go to OpenAI. Please leave out private details." : "Local preview · Searching public portfolio entries without AI."}</p>
      {error && <p role="alert">Couldn’t reach the portfolio. Please try again.</p>}
      {!started ? (
        <div className={styles.starters}>
          {starters.map(({ Icon, question }) => (
            <button key={question} onClick={() => ask(question)}>
              <Icon size={19} aria-hidden="true" />{question}<ArrowUpRight size={17} aria-hidden="true" />
            </button>
          ))}
        </div>
      ) : (
        <div className={styles.contacts}>
          <Link href="/#contact">Discuss a role</Link>
          <a href={profile.cvUrl} download>Download CV</a>
          <a href={profile.bookCallUrl} target="_blank" rel="noopener noreferrer">Book a call</a>
        </div>
      )}
      <Link href="/lab" className={styles.cross}>Try the Investigation Lab <ArrowRight size={16} /></Link>
    </section>
  );
}

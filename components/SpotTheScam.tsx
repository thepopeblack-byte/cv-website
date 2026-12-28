"use client";

import {
  ArrowRight, BriefcaseBusiness, Check, CircleCheck, CircleX, Coins, Download, Flag, Gamepad2,
  Landmark, ReceiptText, ScanSearch, ShoppingBag, Timer, Trophy, X,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { ScamCase } from "@/data/scamCases";
import { nextRound } from "@/lib/gameDeck";
import { GameFinish } from "./GameFinish";
import shared from "./GameInvite.module.css";
import styles from "./SpotTheScam.module.css";

const icons = {
  Banking: Landmark, Work: BriefcaseBusiness, Crypto: Coins, Payments: ReceiptText, Shopping: ShoppingBag,
};
const duration = 30_000;

type Round = {
  cases: ScamCase[];
  answers: boolean[];
  phase: "question" | "feedback" | "result";
  remaining: number;
  deadline: number | null;
};

// Only this readout ticks. Scoring uses the actual deadline, even in a throttled tab.
function Countdown({ deadline, remaining }: Pick<Round, "deadline" | "remaining">) {
  const [seconds, setSeconds] = useState(Math.ceil(remaining / 1000));
  useEffect(() => {
    if (deadline === null) return;
    let timer: number;
    const tick = () => {
      const left = Math.max(0, deadline - performance.now());
      setSeconds(Math.ceil(left / 1000));
      if (left) timer = window.setTimeout(tick, left % 1000 || 1000);
    };
    timer = window.setTimeout(tick, 0);
    return () => window.clearTimeout(timer);
  }, [deadline]);
  return (
    <span role="timer" data-low={seconds <= 5 || undefined}>
      <Timer size={16} aria-hidden="true" />{deadline === null ? Math.ceil(remaining / 1000) : seconds}s
    </span>
  );
}

type GameProps = { onClassic: () => void; standalone: boolean };

function Challenge({ onClassic, standalone }: GameProps) {
  const starting = useRef(false);
  const [round, setRound] = useState<Round | null>(null);
  const [timed, setTimed] = useState(true);
  const heading = useRef<HTMLHeadingElement>(null);
  const deadline = round?.deadline;

  useEffect(() => {
    if (deadline == null) return;
    const timeout = window.setTimeout(() => {
      setRound((current) => current?.deadline === deadline
        ? { ...current, phase: "result", remaining: 0, deadline: null }
        : current);
    }, Math.max(0, deadline - performance.now()));
    return () => window.clearTimeout(timeout);
  }, [deadline]);

  useEffect(() => {
    heading.current?.focus({ preventScroll: true });
  }, [round]);

  async function start() {
    if (starting.current) return;
    starting.current = true;
    const cases = await nextRound();
    starting.current = false;
    setRound({
      cases, answers: [], phase: "question", remaining: duration,
      deadline: timed ? performance.now() + duration : null,
    });
  }

  if (!round) {
    return (
      <div className={styles.welcome}>
        <div className={styles.art} aria-hidden="true" />
        <h2 ref={heading} tabIndex={-1}>Spot the Scam</h2>
        <p>Five quick scenarios. Can you spot the red flags?</p>
        <label className={styles.toggle}>
          <Timer size={16} aria-hidden="true" /> 30-second timer
          <input type="checkbox" role="switch" checked={timed} onChange={() => setTimed(!timed)} />
        </label>
        <button className={styles.primary} onClick={start}>Start game <ArrowRight size={18} /></button>
        <div className={styles.options}>
          <button className={styles.other} onClick={onClassic}><Gamepad2 size={17} /> Play tic-tac-toe</button>
          {!standalone && <a className={styles.other} href="/games"><Download size={15} /> Play offline</a>}
        </div>
      </div>
    );
  }

  const { answers, cases, phase, remaining } = round;
  if (!cases.length) return <h2>You’ve solved every available case.</h2>;
  const score = answers.filter(Boolean).length;
  if (phase === "result") {
    const title = !remaining ? "Time’s up!" : score === cases.length ? "Sharp eye!" : score >= 3 ? "Nicely spotted!" : "Good practice!";
    return (
      <div className={styles.result}>
        <Trophy size={40} aria-hidden="true" />
        <h2 ref={heading} tabIndex={-1}>{title} <span className="sr-only">{score} out of {cases.length} correct.</span></h2>
        <div className={styles.score}>{score}<span> / {cases.length}</span></div>
        <p>{remaining ? "Correct calls" : `Correct calls · ${cases.length - answers.length} unanswered`}</p>
        <GameFinish replay={start} />
      </div>
    );
  }

  const feedback = phase === "feedback";
  const index = feedback ? answers.length - 1 : answers.length;
  const current = cases[index];
  const correct = answers[index];
  const Icon = icons[current.topic];
  const last = index === cases.length - 1;

  function choose(redFlag: boolean) {
    if (!round || round.phase !== "question") return;
    const left = round.deadline === null ? remaining : Math.max(0, round.deadline - performance.now());
    setRound({
      ...round, remaining: left, deadline: null,
      phase: left ? "feedback" : "result",
      answers: left ? [...answers, current.redFlag === redFlag] : answers,
    });
  }

  function advance() {
    if (!round || round.phase !== "feedback") return;
    setRound({
      ...round, phase: last ? "result" : "question",
      deadline: timed && !last ? performance.now() + remaining : null,
    });
  }

  const verdict = current.redFlag ? "Red flag" : "Looks OK";
  return (
    <div className={styles.play}>
      <div className={styles.mast}><ScanSearch size={19} aria-hidden="true" /> Spot the Scam</div>
      <div className={styles.progress}>
        <span>{index + 1} / {cases.length}</span>
        <div aria-hidden="true">
          {cases.map((item, i) => (
            <i key={item.topic} data-state={i < answers.length ? (answers[i] ? "right" : "wrong") : i === index ? "active" : undefined} />
          ))}
        </div>
        {timed && <Countdown remaining={remaining} deadline={round.deadline} />}
      </div>
      <div className={styles.message} key={index}>
        {!feedback && <span className={styles.topic}><Icon size={19} aria-hidden="true" />{current.topic}</span>}
        <h2 ref={heading} tabIndex={-1} aria-describedby={feedback ? "scam-clue" : undefined}>
          <span className="sr-only">Case {index + 1}. </span>
          {current.prompt}
        </h2>
        {feedback && (
          <div id="scam-clue" className={styles.clue}>
            <strong data-correct={correct}>
              {correct ? <CircleCheck size={18} /> : <CircleX size={18} />}
              {correct ? "Correct" : "Not quite"} · {verdict}
            </strong>
            <p>{current.clue}</p>
          </div>
        )}
      </div>
      {feedback ? (
        <button className={styles.primary} onClick={advance}>
          {last ? "See score" : "Next"} <ArrowRight size={18} />
        </button>
      ) : (
        <div className={styles.choices}>
          <button onClick={() => choose(false)}><Check size={19} /> Looks OK</button>
          <button onClick={() => choose(true)}><Flag size={17} /> Red flag</button>
        </div>
      )}
    </div>
  );
}

export function SpotTheScam({ onClassic, standalone }: GameProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        className={shared.invite}
        onClick={() => {
          dialog.current?.showModal();
          setOpen(true);
        }}
      >
        <ScanSearch size={21} aria-hidden="true" /> Spot the Scam <span className={styles.time}>30s</span>
      </button>
      <dialog
        className={`${shared.dialog} ${styles.dialog}`}
        ref={dialog}
        aria-label="Spot the Scam"
        onClose={(event) => { if (!event.currentTarget.open) setOpen(false); }}
        onClick={(event) => { if (event.target === event.currentTarget) event.currentTarget.close(); }}
      >
        <div className={styles.frame}>
          <button className={shared.close} aria-label="Close game" onClick={() => dialog.current?.close()}>
            <X size={19} aria-hidden="true" />
          </button>
          {open && <Challenge standalone={standalone} onClassic={() => {
            dialog.current?.close();
            onClassic();
          }} />}
        </div>
      </dialog>
    </>
  );
}

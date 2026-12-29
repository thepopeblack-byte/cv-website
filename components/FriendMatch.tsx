import { Check, Copy, Link2, Share2, Timer, Trophy, UsersRound, X } from "lucide-react";
import { useEffect, useRef, useState, type Ref } from "react";
import type { MatchView } from "@/lib/gameRooms";
import { result } from "@/lib/three-in-a-row";
import { GameBoard, Piece } from "./GameBoard";
import { GameFinish } from "./GameFinish";
import { useFriendMatch, type Invite } from "./useFriendMatch";
import styles from "./FriendMatch.module.css";
import quiz from "./SpotTheScam.module.css";

const titles = { classic: "Tic-tac-toe", scam: "Spot the Scam" };
const rules = {
  classic: "Get three in a row. You have 30 seconds per turn. Run out of time and your friend wins.",
  scam: "Five cases, 15 seconds each. Earn 100 points per correct call and up to 10 extra for speed.",
};

function Clock({ remaining }: { remaining: number }) {
  const [seconds, setSeconds] = useState(Math.ceil(remaining / 1000));
  useEffect(() => {
    const end = performance.now() + remaining;
    const update = () => setSeconds(Math.max(0, Math.ceil((end - performance.now()) / 1000)));
    const timer = window.setInterval(update, 150);
    return () => window.clearInterval(timer);
  }, [remaining]);
  return <span className={styles.clock} role="timer"><Timer size={15} aria-hidden="true" />{seconds}s</span>;
}

function ShareLink({ link, title }: { link: string; title: string }) {
  const [status, setStatus] = useState("");
  const input = useRef<HTMLInputElement>(null);
  async function copy() {
    try {
      await navigator.clipboard.writeText(link);
      setStatus("Link copied");
    } catch {
      input.current?.select();
      setStatus("Select and copy the link above.");
    }
  }
  async function share() {
    try {
      await navigator.share({ text: "Play " + title + " with me on Popeblack", url: link });
    } catch (error) {
      if (!(error instanceof DOMException && error.name === "AbortError")) void copy();
    }
  }
  return (
    <>
      <span className={styles.symbol}><Link2 aria-hidden="true" /></span>
      <h2>Invite a friend</h2>
      <p>Send this private link to one person. It expires in 10 minutes.</p>
      <input aria-label="Invitation link" ref={input} value={link} readOnly onFocus={e => e.target.select()} />
      <div className={styles.buttons}>
        <button className={styles.primary} onClick={copy}><Copy size={16} aria-hidden="true" /> Copy link</button>
        {typeof navigator.share === "function" && (
          <button className={styles.secondary} onClick={share}><Share2 size={16} aria-hidden="true" /> Share</button>
        )}
      </div>
      <p role="status" className={styles.note}>{status || "Waiting for your friend…"}</p>
    </>
  );
}

function Scores({ view }: { view: MatchView }) {
  const { me, peer, seat, game } = view;
  if (!peer) return null;
  const classic = game === "classic";
  return (
    <div className={styles.scores} role="group" data-mark={classic ? seat : undefined} aria-label={classic ? "Match wins" : "Round points"}>
      <div>{classic && <Piece mark={seat} />} <span>You</span><b>{classic ? me.wins : me.points}</b></div>
      <small>{classic ? "wins" : "pts"}</small>
      <div><b>{classic ? peer.wins : peer.points}</b><span>{peer.name}</span>{classic && <Piece mark={seat === "X" ? "O" : "X"} />}</div>
    </div>
  );
}

type Props = { invite: Invite; leave: Ref<() => void> };

export function FriendMatch({ invite, leave }: Props) {
  const { view, link, busy, offline, error, ended, enter, play } = useFriendMatch(invite, leave);
  const root = useRef<HTMLDivElement>(null);
  const title = titles[invite.game];
  const classic = invite.game === "classic";
  const peer = view?.peer;
  const phase = view?.phase;
  const blocked = offline || busy;
  const ready = () => play({ action: "ready" });
  const step = classic ? null : view?.step;
  useEffect(() => {
    const parent = root.current;
    if (!parent) return;
    const dialog = parent.closest("dialog");
    if (dialog) dialog.scrollTop = 0;
    const heading = parent.querySelector("h2");
    if (heading) {
      heading.tabIndex = -1;
      heading.focus({ preventScroll: true });
    }
  }, [phase, peer?.name, step, ended]);

  function body() {
    if (ended || phase === "left") return (
      <>
        <h2>Match closed</h2>
        <p>{ended || "Your friend left the match. Exit to start a new game."}</p>
      </>
    );
    if (!view && invite.token) return <p role="status">Rejoining the game…</p>;
    if (!view) return (
      <form onSubmit={e => {
        e.preventDefault();
        void enter(String(new FormData(e.currentTarget).get("nickname")));
      }}>
        <span className={styles.symbol}><UsersRound aria-hidden="true" /></span>
        <h2>{title}</h2>
        <p>{rules[invite.game]}</p>
        <label className={styles.name}>Your nickname
          <input name="nickname" placeholder="Choose a name" autoComplete="off" required maxLength={16}
            data-clarity-mask="true" spellCheck={false} />
        </label>
        <button type="submit" className={styles.primary} disabled={blocked}>
          {busy ? "Connecting…" : invite.id ? "Join game" : "Create invite link"}
        </button>
      </form>
    );
    if (!peer) return <ShareLink link={link} title={title} />;
    const { me, seat, round, turn, winner, board, question, answer, reveal } = view;
    const clock = <Clock key={view.version} remaining={view.remaining} />;
    if (phase === "lobby" || phase === "countdown") return (
      <>
        <h2>{me.name} <em>vs</em> {peer.name}</h2>
        <p>{rules[invite.game]}</p>
        {phase === "countdown" ? (
          <div className={styles.start} role="status">Starting in {clock}</div>
        ) : (
          <>
            <p className={styles.note} role="status">{peer.ready ? peer.name + " is ready." : "Starts when you’re both ready."}</p>
            <button className={styles.primary} disabled={blocked || me.ready} onClick={ready}>
              {me.ready ? "Waiting for your friend…" : "I’m ready"}
            </button>
          </>
        )}
      </>
    );
    if (phase === "result") {
      const outcome = result(board);
      return (
        <>
          {!classic && <Trophy className={styles.trophy} aria-hidden="true" />}
          <h2>{winner === "draw" ? "It’s a draw" : winner === seat ? "You won!" : peer.name + " wins"}</h2>
          {classic && !outcome && <p>Time ran out.</p>}
          <Scores view={view} />
          {classic ? <GameBoard board={board} line={outcome?.line} locked play={() => {}} /> :
            <p>Match wins: {me.wins} to {peer.wins}</p>}
          <p role="status" className={styles.note}>
            {me.ready ? "Waiting for " + peer.name + "…" : peer.ready ? peer.name + " wants a rematch." : "Round " + round + " complete"}
          </p>
          <GameFinish replay={ready} disabled={blocked || me.ready} label={me.ready ? "Ready" : "Rematch"} />
        </>
      );
    }
    if (classic) return (
      <>
        <Scores view={view} />
        <div className={styles.row}>
          <h2 aria-live="polite">{turn === seat ? "Your turn" : "Friend’s turn"}</h2>{clock}
        </div>
        <GameBoard board={board} mark={seat} locked={blocked || turn !== seat} play={square => play({ action: "move", square })} />
      </>
    );
    if (!question) return null;
    return (
      <>
        <Scores view={view} />
        <div className={styles.row}>
          <span>{view.step + 1} / 5 · {question.topic}</span>{clock}
        </div>
        <h2 className={styles.prompt}>{question.prompt}</h2>
        {reveal ? (
          <div className={quiz.clue} role="status">
            <strong data-correct={answer === reveal.redFlag}>{answer === null ? "Time’s up" : answer === reveal.redFlag ? "Correct" : "Not quite"} · {reveal.redFlag ? "Red flag" : "Looks OK"}</strong>
            <p>{reveal.clue}</p>
          </div>
        ) : answer !== null ? (
          <p role="status">Answer locked. Waiting for your friend…</p>
        ) : (
          <div className={quiz.choices}>
            <button disabled={blocked} onClick={() => play({ action: "answer", flag: false })}><Check size={18} /> Looks OK</button>
            <button disabled={blocked} onClick={() => play({ action: "answer", flag: true })}><X size={18} /> Red flag</button>
          </div>
        )}
      </>
    );
  }

  return (
    <div ref={root} className={styles.room} data-phase={phase}>
      <div className={styles.eyebrow}>{view || invite.token ? title : invite.id ? "Friend invitation" : "Private challenge"}</div>
      {body()}
      {!ended && (offline || error) && <p role="alert" className={styles.error}>
        {offline ? view || invite.token ? "Offline. Reconnecting…" : "Connect to the internet to play a friend." : error}
      </p>}
    </div>
  );
}

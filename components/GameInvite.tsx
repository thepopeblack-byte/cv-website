"use client";

import { ArrowLeft, ChevronRight, Download, Gamepad2, Lightbulb, RotateCcw, UserRound, UsersRound, X } from "lucide-react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { GameBoard, Piece, positions } from "./GameBoard";
import { FriendMatch } from "./FriendMatch";
import { readInvite, type Invite } from "./useFriendMatch";
import { finishedSolo, useGameStats } from "./useGameStats";
import type { Game } from "@/lib/gameRooms";
import { GameFinish } from "./GameFinish";
import { SpotTheScam } from "./SpotTheScam";
import { hintFor, replyTo, result, type Board } from "@/lib/three-in-a-row";
import styles from "./GameInvite.module.css";

const emptyBoard: Board = Array(9).fill(null);
const initialGame = {
  board: emptyBoard,
  scores: { X: 0, O: 0, draw: 0 },
  openings: {} as Record<number, number[]>,
};

function playTurn(game: typeof initialGame, index: number) {
  const board = [...game.board];
  board[index] = "X";
  let openings = game.openings;
  // Resolve both moves together so the next tap never waits on an animation.
  if (!result(board)) {
    const firstTurn = !game.board.includes("X");
    const recent = firstTurn ? openings[index] ?? [] : [];
    const reply = replyTo(board, recent);
    board[reply] = "O";
    if (firstTurn) openings = { ...openings, [index]: [reply, ...recent].slice(0, 2) };
  }
  const winner = result(board)?.winner;
  if (!winner) return { ...game, board, openings };

  return {
    board,
    openings,
    scores: { ...game.scores, [winner]: game.scores[winner] + 1 },
  };
}

function GameChoices({ choose, challenge, active = true }: {
  choose: (game: Game) => void; challenge: (game: Game) => void; active?: boolean;
}) {
  const [friends, setFriends] = useState(false);
  const stats = useGameStats(active);
  const solo = stats ? stats.scam.solo + stats.classic.solo : 0;
  const challenges = stats ? stats.scam.challenge + stats.classic.challenge : 0;
  function played(game: Game) {
    if (!stats) return null;
    const count = friends ? stats[game].challenge : stats[game].solo;
    const unit = friends ? "challenge" : "solo game";
    return <small className={styles.played}>{count.toLocaleString("en-GB")} {unit}{count === 1 ? "" : "s"}</small>;
  }
  const select = friends ? challenge : choose;
  return (
    <>
      <div className={styles.modes} role="group" aria-label="Play mode">
        <button type="button" aria-pressed={!friends} onClick={() => setFriends(false)}>
          <UserRound size={15} aria-hidden="true" /> Play solo
        </button>
        <button type="button" aria-pressed={friends} onClick={() => setFriends(true)}>
          <UsersRound size={16} aria-hidden="true" /> Challenge a friend
        </button>
      </div>
      <div className={styles.choices}>
        <button type="button" data-game="scam" aria-label="Spot the Scam" onClick={() => select("scam")}>
          <span className={styles.envelope} aria-hidden="true" />
          <strong>Spot the Scam</strong>
          {played("scam") ?? <small>{friends ? "Race to spot the scam" : "Find the red flags"}</small>}
        </button>
        <button type="button" data-game="classic" aria-label="Tic-tac-toe" onClick={() => select("classic")}>
          <span className={styles.miniBoard} aria-hidden="true">
            <span>
              <Piece mark="X" /><Piece mark="O" /><i />
              <i /><Piece mark="X" /><Piece mark="O" />
              <Piece mark="O" /><i /><Piece mark="X" />
            </span>
          </span>
          <strong>Tic-tac-toe</strong>
          {played("classic") ?? <small>{friends ? "Take turns live" : "Beat Popeblack"}</small>}
        </button>
      </div>
      {stats && (
        <div className={styles.tally} role="group" aria-label="Completed games across the site">
          <dl>
            <div><dt>Games played</dt><dd>{(solo + challenges).toLocaleString("en-GB")}</dd></div>
            <div><dt>Solo</dt><dd>{solo.toLocaleString("en-GB")}</dd></div>
            <div><dt>Challenges</dt><dd>{challenges.toLocaleString("en-GB")}</dd></div>
          </dl>
          <small>Since <time dateTime={stats.since}>{new Date(stats.since).toLocaleDateString("en-GB", {
            day: "numeric", month: "short", year: "numeric", timeZone: "UTC",
          })}</time></small>
        </div>
      )}
    </>
  );
}

export function GameInvite({ placement = "hero" }: { placement?: "hero" | "floating" | "standalone" }) {
  const standalone = placement === "standalone";
  const floating = placement === "floating";
  const track = useRef<HTMLDivElement>(null);
  const [dock, setDock] = useState<HTMLElement | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const [screen, setScreen] = useState<Game | "menu" | "friends" | null>(null);
  const [invite, setInvite] = useState<Invite>({ game: "classic" });
  const leave = useRef<(() => void) | null>(null);
  const previous = useRef<Game>("scam");
  const [game, setGame] = useState(initialGame);
  const [hint, setHint] = useState<number>();
  const { board, scores } = game;
  const outcome = result(board);
  const status = outcome
    ? { X: "You won!", O: "Popeblack wins", draw: "It’s a draw" }[outcome.winner]
    : hint !== undefined ? `Try ${positions[hint].toLowerCase()}` : "Your turn";

  useEffect(() => {
    const open = () => {
      const incoming = readInvite();
      if (incoming) {
        setInvite(incoming);
        setScreen("friends");
      }
    };
    const frame = requestAnimationFrame(open);
    window.addEventListener("hashchange", open);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("hashchange", open);
    };
  }, []);

  function challenge(game: Game) {
    setInvite({ game });
    setScreen("friends");
  }

  useEffect(() => {
    const home = track.current;
    if (standalone || !home) return;

    const mobile = window.matchMedia("(max-width: 1023px)");
    let inView = !floating;
    const update = () => {
      const slot = mobile.matches ? "mobile-game-slot" : "desktop-game-slot";
      setDock(inView ? null : document.getElementById(slot));
    };

    // Observe the reserved space, not the moving button, so docking never shifts the page.
    const observer = new IntersectionObserver(
      (entries) => {
        inView = entries[entries.length - 1].intersectionRatio >= 0.99;
        update();
      },
      { rootMargin: "-110px 0px 0px", threshold: 0.99 },
    );
    if (floating) update();
    else observer.observe(home);
    mobile.addEventListener("change", update);
    return () => {
      observer.disconnect();
      mobile.removeEventListener("change", update);
    };
  }, [standalone, floating]);

  useLayoutEffect(() => {
    const modal = dialog.current;
    if (!screen || !modal) return;
    if (!modal.open) modal.showModal();
    modal.scrollTop = 0;
    if (screen === "menu") {
      modal.querySelector<HTMLButtonElement>(`[data-game="${previous.current}"]`)?.focus();
    } else {
      previous.current = screen === "friends" ? invite.game : screen;
      if (screen === "classic") modal.querySelector<HTMLHeadingElement>("h2")?.focus();
    }
  }, [screen, invite]);

  function back() {
    if (screen === "friends") leave.current?.();
    if (standalone) dialog.current?.close();
    else setScreen("menu");
  }

  function play(index: number) {
    if (outcome || board[index]) return;
    setHint(undefined);
    const next = playTurn(game, index);
    setGame(next);
    if (result(next.board)) finishedSolo("classic");
  }

  function restart() {
    setHint(undefined);
    setGame({ ...game, board: emptyBoard });
    dialog.current?.querySelector<HTMLButtonElement>("[data-square]")?.focus();
  }

  return (
    <div className={styles.track} ref={track} data-placement={placement}>
      {standalone ? (
        <GameChoices choose={setScreen} challenge={challenge} active={!screen} />
      ) : dock ? (
        createPortal(
          <button
            type="button"
            className={styles.docked}
            aria-haspopup="dialog"
            aria-label="Play a game"
            title="Play a game"
            onClick={() => setScreen("menu")}
          >
            <Gamepad2 size={23} aria-hidden="true" />
            <span>Play</span>
          </button>,
          dock,
        )
      ) : !floating && (
        <button className={styles.invite} onClick={() => setScreen("menu")} aria-haspopup="dialog" type="button">
          <Gamepad2 size={21} aria-hidden="true" /> Play a game <ChevronRight size={16} aria-hidden="true" />
        </button>
      )}

      <dialog
        className={styles.dialog}
        ref={dialog}
        data-screen={screen}
        aria-label={screen === "friends" ? "Private challenge" : screen === "classic" ? "You vs. Popeblack" : screen === "scam" ? "Spot the Scam" : "Pick a game"}
        aria-describedby={screen === "classic" && !outcome ? "match-rules" : undefined}
        onClose={(event) => {
          if (!event.currentTarget.open) {
            if (screen === "friends") leave.current?.();
            setScreen(null);
          }
        }}
        onClick={(event) => {
          if (event.target === event.currentTarget) event.currentTarget.close();
        }}
      >
        <button className={styles.close} aria-label="Close game" onClick={() => dialog.current?.close()}>
          <X size={19} aria-hidden="true" />
        </button>
        {screen === "menu" && (
          <div className={styles.menu}>
            <h2>Pick a game</h2>
            <GameChoices choose={setScreen} challenge={challenge} />
            <a href="/games" className={styles.offline}><Download size={16} aria-hidden="true" /> Play offline</a>
          </div>
        )}
        {screen && screen !== "menu" && (
          <button type="button" className={styles.back} onClick={back}>
            <ArrowLeft size={16} aria-hidden="true" /> {screen === "friends" ? "Exit" : "Games"}
          </button>
        )}
        {screen === "friends" && <FriendMatch key={invite.id || invite.game} invite={invite} leave={leave} />}
        {screen === "scam" && <SpotTheScam />}
        {screen === "classic" && <div className={styles.match} data-finished={outcome ? true : undefined}>
          <h2 tabIndex={-1}>{outcome ? status : "You vs. Popeblack"}</h2>
          {!outcome && <p id="match-rules">You’re X. Get three in a row to win.</p>}
          <span className="sr-only" role="status" aria-atomic="true">{status}</span>

          <div className={styles.scores} aria-label="Score" role="group">
            <div><Piece mark="X" /> You <strong>{scores.X}</strong></div>
            <div>Draws <strong>{scores.draw}</strong></div>
            <div><Piece mark="O" /> Popeblack <strong>{scores.O}</strong></div>
          </div>

          <GameBoard board={board} play={play} line={outcome?.line} hint={hint} locked={!!outcome} />

          {outcome ? (
            <GameFinish replay={restart} />
          ) : (
            <div className={styles.controls}>
              <div className={styles.status} aria-hidden="true">
                <span />
                {status}
              </div>
              <div className={styles.tools}>
                <button
                  aria-label="Show hint"
                  title="Show hint"
                  onClick={() => setHint(hintFor(board))}
                >
                  <Lightbulb size={17} aria-hidden="true" /> Hint
                </button>
                <button aria-label="Restart round" title="Restart round" onClick={restart}>
                  <RotateCcw size={17} aria-hidden="true" />
                </button>
              </div>
            </div>
          )}
        </div>}
      </dialog>
    </div>
  );
}

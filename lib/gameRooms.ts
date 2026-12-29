import { randomUUID } from "node:crypto";
import { matchDeck } from "./gameDeck";
import { result, type Board, type Mark } from "./three-in-a-row";

export type Game = "classic" | "scam";
type Phase = "lobby" | "countdown" | "play" | "reveal" | "result" | "left";
type Player = {
  name: string;
  token: string;
  ready: boolean;
  wins: number;
  points: number;
  answer: boolean | null;
  bonus: number;
};
const idleLimit = 10 * 60_000;
const questionTime = 15_000;
const turnTime = 30_000;
const other = (seat: Mark) => seat === "X" ? "O" : "X";

export class MatchError extends Error {
  constructor(message: string, readonly status = 400) {
    super(message);
  }
}

function player(name: unknown): Player {
  if (typeof name !== "string" || !/^[\p{L}\p{N}][\p{L}\p{M}\p{N} ._'-]{0,15}$/u.test(name.trim())) {
    throw new MatchError("Use a short nickname starting with a letter or number.");
  }
  return { name: name.trim(), token: randomUUID(), ready: false, wins: 0, points: 0, answer: null, bonus: 0 };
}

class Room {
  readonly id = randomUUID();
  readonly seats: { X: Player; O?: Player };
  private readonly draw = matchDeck();
  private questions: ReturnType<typeof this.draw> = [];
  private board: Board = Array(9).fill(null);
  private turn: Mark = "X";
  private phase: Phase = "lobby";
  private winner: Mark | "draw" | null = null;
  private deadline = 0;
  private round = 0;
  private step = 0;
  private version = 1;
  private played = false;
  private listeners = new Set<() => void>();
  expires = Date.now() + idleLimit;

  constructor(readonly game: Game, host: Player, private readonly onFinish: (game: Game) => void) {
    this.seats = { X: host };
  }

  private changed() {
    this.version++;
    this.expires = Date.now() + (this.phase === "left" ? 30_000 : idleLimit);
    for (const notify of this.listeners) notify();
  }

  join(guest: Player) {
    if (this.seats.O || this.phase !== "lobby") throw new MatchError("This invitation is no longer available.", 409);
    this.seats.O = guest;
    this.changed();
  }

  private finish(winner: Mark | "draw") {
    this.winner = winner;
    if (winner !== "draw") this.seats[winner]!.wins++;
    this.phase = "result";
    this.deadline = 0;
    if (this.played) this.onFinish(this.game);
  }

  private reveal(now: number) {
    for (const p of [this.seats.X, this.seats.O!]) {
      if (p.answer === this.questions[this.step].redFlag) p.points += 100 + p.bonus;
    }
    this.phase = "reveal";
    this.deadline = now + 4_000;
  }

  // Catch up on server time even when both browsers were asleep.
  tick(now: number) {
    while (this.deadline && now >= this.deadline) {
      if (this.phase === "countdown") {
        this.phase = "play";
        this.deadline += this.game === "classic" ? turnTime : questionTime;
      } else if (this.phase === "reveal") {
        const { X, O } = this.seats;
        if (this.step + 1 === this.questions.length) {
          this.finish(X.points === O!.points ? "draw" : X.points > O!.points ? "X" : "O");
        } else {
          this.step++;
          X.answer = O!.answer = null;
          this.phase = "play";
          this.deadline += questionTime;
        }
      } else if (this.game === "classic") {
        this.finish(other(this.turn));
      } else {
        this.reveal(this.deadline);
      }
      this.changed();
    }
  }

  private ready(me: Player, now: number) {
    const { X, O } = this.seats;
    if (!O || me.ready || (this.phase !== "lobby" && this.phase !== "result")) return;
    me.ready = true;
    if (X.ready && O.ready) {
      X.ready = O.ready = false;
      X.answer = O.answer = null;
      X.points = O.points = 0;
      this.turn = this.round++ % 2 ? "O" : "X";
      this.step = 0;
      this.played = false;
      this.winner = null;
      this.board.fill(null);
      if (this.game === "scam") this.questions = this.draw();
      this.phase = "countdown";
      this.deadline = now + 3_000;
    }
    this.changed();
  }

  // Hold a single request per client until a move, clock transition or heartbeat.
  private wait(signal?: AbortSignal) {
    if (signal?.aborted) return;
    if (this.listeners.size >= 4) throw new MatchError("Too many open tabs for this game.", 429);
    return new Promise<void>((resolve) => {
      const wake = () => {
        clearTimeout(timer);
        this.listeners.delete(wake);
        signal?.removeEventListener("abort", wake);
        resolve();
      };
      const until = Math.min(this.deadline || Infinity, this.expires);
      const timer = setTimeout(wake, Math.min(15_000, Math.max(1, until - Date.now())));
      this.listeners.add(wake);
      signal?.addEventListener("abort", wake, { once: true });
    });
  }

  async act(input: Record<string, unknown>, signal?: AbortSignal) {
    const { X, O } = this.seats;
    const seat = input.token === X.token ? "X" : O && input.token === O.token ? "O" : null;
    if (!seat) throw new MatchError("Open the original invitation to join.", 403);
    const me = this.seats[seat]!;
    const now = Date.now();
    this.tick(now);
    if (input.action === "watch") {
      if (input.version === this.version && this.phase !== "left") await this.wait(signal);
      if (Date.now() >= this.expires) throw expired();
      this.tick(Date.now());
    } else if (input.action === "leave") {
      this.phase = "left";
      this.deadline = 0;
      this.changed();
    } else if (input.round === this.round && input.step === this.step) {
      // Stale or duplicate taps only return the latest view, never a second move.
      if (input.action === "ready") {
        this.ready(me, now);
      } else if (this.phase === "play" && this.game === "classic" && input.action === "move") {
        const i = input.square;
        if (seat === this.turn && typeof i === "number" && Number.isInteger(i) && this.board[i] === null) {
          this.board[i] = seat;
          this.played = true;
          this.step++;
          this.turn = other(seat);
          this.deadline = now + turnTime;
          const outcome = result(this.board);
          if (outcome) this.finish(outcome.winner);
          this.changed();
        }
      } else if (this.phase === "play" && this.game === "scam" && input.action === "answer") {
        if (me.answer === null && typeof input.flag === "boolean") {
          me.answer = input.flag;
          this.played = true;
          me.bonus = Math.min(10, Math.ceil((this.deadline - now) / 1500));
          if (X.answer !== null && O!.answer !== null) this.reveal(now);
          this.changed();
        }
      }
    }
    return this.view(seat);
  }

  view(seat: Mark) {
    const summary = ({ name, wins, points, ready }: Player) => ({ name, wins, points, ready });
    const item = this.questions[this.step];
    const visible = this.phase === "play" || this.phase === "reveal";
    const peer = this.seats[other(seat)];
    return {
      id: this.id, game: this.game, version: this.version, phase: this.phase,
      seat, round: this.round, step: this.step, turn: this.turn, winner: this.winner,
      remaining: Math.max(0, this.deadline - Date.now()),
      me: summary(this.seats[seat]!), peer: peer ? summary(peer) : null,
      board: [...this.board],
      answer: this.seats[seat]!.answer,
      question: visible && item ? { topic: item.topic, prompt: item.prompt } : null,
      reveal: this.phase === "reveal" ? { redFlag: item.redFlag, clue: item.clue } : null,
    };
  }
}

export type MatchView = ReturnType<Room["view"]>;
const expired = () => new MatchError("This challenge has expired. Start a new one to play.", 410);

// The standalone site runs in one Node process. Rooms are intentionally ephemeral.
export function createLobby(onFinish: (game: Game) => void = () => {}) {
  const rooms = new Map<string, Room>();
  const cleanup = setInterval(() => {
    for (const [id, room] of rooms) if (room.expires <= Date.now()) rooms.delete(id);
  }, 60_000);
  cleanup.unref();

  return async (input: Record<string, unknown>, signal?: AbortSignal) => {
    const { action, game, id, name } = input;
    if (action === "create") {
      if (game !== "classic" && game !== "scam") throw new MatchError("Choose a game.");
      if (rooms.size >= 500) throw new MatchError("All games are busy. Try again shortly.", 503);
      const host = player(name);
      const room = new Room(game, host, onFinish);
      rooms.set(room.id, room);
      return { view: room.view("X"), token: host.token };
    }
    const room = typeof id === "string" && rooms.get(id);
    if (!room || room.expires <= Date.now()) throw expired();
    if (action === "join") {
      if (room.game !== game) throw expired();
      const guest = player(name);
      room.join(guest);
      return { view: room.view("O"), token: guest.token };
    }
    return { view: await room.act(input, signal) };
  };
}

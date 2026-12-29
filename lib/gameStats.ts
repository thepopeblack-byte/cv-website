import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import type { Game } from "./gameRooms";

export type GameStats = {
  since: string;
  classic: { solo: number; challenge: number };
  scam: { solo: number; challenge: number };
};

let store: DatabaseSync | undefined;

function database() {
  if (store) return store;
  const directory = process.env.GAME_DATA_DIR || join(process.cwd(), "runtime-logs", "games");
  mkdirSync(directory, { recursive: true });
  const db = new DatabaseSync(join(directory, "totals.sqlite"));
  try {
    db.exec(`
      PRAGMA busy_timeout = 1500;
      CREATE TABLE IF NOT EXISTS totals (
        game TEXT PRIMARY KEY, solo INTEGER DEFAULT 0, challenge INTEGER DEFAULT 0,
        since TEXT DEFAULT (date('now'))
      );
      INSERT OR IGNORE INTO totals (game) VALUES ('classic'), ('scam');
      CREATE TABLE IF NOT EXISTS receipts (id TEXT PRIMARY KEY) WITHOUT ROWID;
    `);
    store = db;
    return db;
  } catch (error) {
    db.close();
    throw error;
  }
}

export function readStats(): GameStats {
  const rows = database().prepare("SELECT * FROM totals ORDER BY game").all();
  const [classic, scam] = rows;
  return {
    since: String(classic.since),
    classic: { solo: Number(classic.solo), challenge: Number(classic.challenge) },
    scam: { solo: Number(scam.solo), challenge: Number(scam.challenge) },
  };
}

export function recordSolo(game: Game, id: string) {
  const db = database();
  // A reconnect, retry or second tab may resend the same anonymous receipt.
  db.exec("BEGIN IMMEDIATE");
  try {
    const inserted = db.prepare("INSERT OR IGNORE INTO receipts VALUES (?)").run(id);
    if (inserted.changes) db.prepare("UPDATE totals SET solo = solo + 1 WHERE game = ?").run(game);
    db.exec("COMMIT");
  } catch (error) {
    db.exec("ROLLBACK");
    throw error;
  }
}

export function recordChallenge(game: Game) {
  // Only the server's transition to a result counts, not either player's screen.
  try {
    database().prepare("UPDATE totals SET challenge = challenge + 1 WHERE game = ?").run(game);
  } catch {
    console.error("Could not save completed challenge");
  }
}

import { checks, combinations, examples } from "@/data/gameExercises";
import { gameFacts, type GameFact } from "@/data/gameFacts";
import { scamCases, type ScamCase } from "@/data/scamCases";

const storageKey = "popeblack:game-deck:1";
const pools = [...new Set(scamCases.map((item) => item.topic))].map((topic) => ({
  topic,
  questions: scamCases.filter((item) => item.topic === topic),
  patterns: Object.keys(checks).filter((key) => checks[key].topic === topic),
}));
const allExercises = new Set([
  ...Object.keys(checks).map((key) => "case:" + key),
  ...Object.keys(examples).map((key) => "example:" + key),
]);
type History = {
  seen: string[];
  series: Record<string, { offset: number; used: number }>;
  recent: string[];
};
let memory: History = { seen: [], series: {}, recent: [] };
let memoryOnly = false;

function restoreHistory(raw: string | null): History {
  const restored: History = { seen: [], series: {}, recent: [] };
  if (!raw) return restored;
  let stored: Partial<History> | null;
  try {
    stored = JSON.parse(raw);
  } catch {
    // A corrupt snapshot is repairable; a storage permission error is not.
    return restored;
  }
  if (Array.isArray(stored?.seen)) {
    restored.seen = stored.seen.filter((item) => typeof item === "string");
  }
  if (Array.isArray(stored?.recent)) {
    restored.recent = stored.recent.filter((item) => allExercises.has(item)).slice(-allExercises.size);
  }
  if (stored?.series && typeof stored.series === "object") {
    for (const [key, entry] of Object.entries(stored.series)) {
      if (!allExercises.has(key) || !entry) continue;
      const { offset, used } = entry;
      if (Number.isInteger(offset) && offset >= 0 && offset < combinations &&
          Number.isInteger(used) && used >= 0 && used <= combinations) {
        restored.series[key] = { offset, used };
      }
    }
  }
  return restored;
}

// Serialize draws from the portfolio and offline page without a visitor ID.
async function draw<T>(select: (history: History) => T): Promise<T> {
  const reserve = () => {
    if (memoryOnly) return select(memory);
    try {
      memory = restoreHistory(localStorage.getItem(storageKey));
    } catch {
      memoryOnly = true;
      return select(memory);
    }
    const value = select(memory);
    try {
      localStorage.setItem(storageKey, JSON.stringify(memory));
    } catch {
      // A full quota can leave an older, readable snapshot on disk.
      memoryOnly = true;
    }
    return value;
  };
  try {
    if (typeof navigator !== "undefined" && navigator.locks) {
      return await navigator.locks.request(storageKey, reserve);
    }
  } catch (error) {
    if (!(error instanceof DOMException && error.name === "SecurityError")) throw error;
  }
  return reserve();
}

function pick<T>(options: T[]) {
  return options[Math.floor(Math.random() * options.length)];
}

function shuffle<T>(items: T[]) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function variant(history: History, group: "example:" | "case:", keys: string[]) {
  const used = (key: string) => history.series[group + key]?.used ?? 0;
  const available = keys.filter((key) => used(key) < combinations);
  if (!available.length) return null;
  const fresh = available.filter((key) => !history.recent.includes(group + key));
  const choices = fresh.length ? fresh : available;
  const min = Math.min(...choices.map(used));
  const key = pick(choices.filter((id) => used(id) === min));
  const id = group + key;
  const series = history.series[id] ??= { offset: Math.floor(Math.random() * combinations), used: 0 };
  // A stride coprime to 1,000,000 visits every pair once, with constant storage.
  const n = (series.offset + 618033 * series.used++) % combinations;
  // Each topic has its own cooldown. Facts and other topics never evict it.
  const pool = new Set(keys.map((key) => group + key));
  const recent = history.recent.filter((name) => name !== id && pool.has(name));
  const cooldown = group === "case:" ? Math.max(1, keys.length - 3) : 16;
  history.recent = [
    ...history.recent.filter((name) => !pool.has(name)),
    ...[...recent, id].slice(-cooldown),
  ];
  return { key, a: 10 + n % 1000, b: 1100 + Math.floor(n / 1000) };
}

export function nextFact(): Promise<GameFact | null> {
  return draw((history) => {
    const fresh = gameFacts.filter((fact) => !history.seen.includes(fact.text));
    if (fresh.length) {
      const fact = pick(fresh);
      history.seen.push(fact.text);
      return fact;
    }
    const exercise = variant(history, "example:", Object.keys(examples));
    if (!exercise) return null;
    const { key, a, b } = exercise;
    return { text: examples[key](a, b), source: "Worked example" };
  });
}

export function nextRound(): Promise<ScamCase[]> {
  return draw(selectRound);
}

// Private matches share a deck, not the contents of either player's browser.
export function matchDeck() {
  const history = restoreHistory(null);
  return () => selectRound(history);
}

function selectRound(history: History): ScamCase[] {
  const seen = new Set(history.seen);
  // Prioritise topics with only one verdict left, randomising ties.
  const remaining = shuffle(pools).map(({ topic, questions, patterns }) => {
    const fresh = questions.filter((item) => !seen.has(item.prompt));
    const flags = fresh.filter((item) => item.redFlag);
    const normal = fresh.filter((item) => !item.redFlag);
    return {
      topic, patterns, flags, normal,
      priority: Number(flags.length > 0) - Number(normal.length > 0),
    };
  }).sort((a, b) => b.priority - a.priority);
  const cases: ScamCase[] = [];
  // Two of each verdict, with a flexible fifth. Shuffle again before play.
  for (const [i, { topic, patterns, flags, normal, priority }] of remaining.entries()) {
    const redFlag = i < 2 || (i === 2 && (priority > 0 || (priority === 0 && Math.random() < 0.5)));
    const fresh = redFlag ? flags : normal;
    if (fresh.length) {
      const item = pick(fresh);
      history.seen.push(item.prompt);
      cases.push(item);
      continue;
    }
    const exercise = variant(history, "case:", patterns);
    if (!exercise) continue;
    const { key, a, b } = exercise;
    const check = checks[key];
    cases.push({ topic, redFlag, prompt: check.prompt(a, b, redFlag), clue: redFlag ? check.flag : check.ok });
  }
  return shuffle(cases);
}

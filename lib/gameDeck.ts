import { checks, combinations, examples } from "@/data/gameExercises";
import { gameFacts, type GameFact } from "@/data/gameFacts";
import { scamCases, type ScamCase } from "@/data/scamCases";

const storageKey = "popeblack:game-deck:1";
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
    restored.recent = stored.recent.filter((item) => typeof item === "string").slice(-16);
  }
  if (stored?.series && typeof stored.series === "object") {
    for (const [key, entry] of Object.entries(stored.series)) {
      if (!/^(case|example):/.test(key) || !entry) continue;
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

function variant(history: History, group: string, keys: string[]) {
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
  history.recent = [...history.recent.filter((name) => name !== id), id].slice(-16);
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

const topics = [...new Set(scamCases.map((item) => item.topic))];

export function nextRound(): Promise<ScamCase[]> {
  return draw((history) => {
    const flags = shuffle([true, true, false, false, Math.random() < 0.5]);
    const cases: ScamCase[] = [];
    for (const [i, topic] of shuffle(topics).entries()) {
      const redFlag = flags[i];
      const fresh = scamCases.filter((item) => item.topic === topic && item.redFlag === redFlag
        && !history.seen.includes(item.prompt));
      if (fresh.length) {
        const item = pick(fresh);
        history.seen.push(item.prompt);
        cases.push(item);
        continue;
      }
      const keys = Object.keys(checks).filter((key) => checks[key].topic === topic);
      const exercise = variant(history, "case:", keys);
      if (!exercise) continue;
      const { key, a, b } = exercise;
      const check = checks[key];
      cases.push({ topic, redFlag, prompt: check.prompt(a, b, redFlag), clue: redFlag ? check.flag : check.ok });
    }
    return cases;
  });
}

// In-memory guards. They reset when the server restarts or a new serverless instance starts,
// so the Anthropic Console spend limit is the real hard cap. See ARCHITECTURE.md.
const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 5;
const DAILY_CAP_USD = Number(process.env.LLM_DAILY_CAP_USD ?? 4);

const hits = new Map<string, number[]>();
const keyed = new Map<string, number[]>();
let day = "";
let spent = 0;

export function checkRate(ip: string, now = Date.now()): boolean {
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  if (recent.length >= MAX_PER_WINDOW) {
    hits.set(ip, recent);
    return false;
  }
  recent.push(now);
  hits.set(ip, recent);
  return true;
}

/** General limiter: at most `max` hits per `windowMs` for a key such as "report:1.2.3.4". */
export function checkRateKey(key: string, max: number, windowMs: number, now = Date.now()): boolean {
  const recent = (keyed.get(key) ?? []).filter((t) => now - t < windowMs);
  if (recent.length >= max) {
    keyed.set(key, recent);
    return false;
  }
  recent.push(now);
  keyed.set(key, recent);
  return true;
}

function rollover(now: Date) {
  const today = now.toISOString().slice(0, 10);
  if (today !== day) {
    day = today;
    spent = 0;
  }
}

export function spendAllowed(now = new Date()): boolean {
  rollover(now);
  return spent < DAILY_CAP_USD;
}

export function recordSpend(usd: number, now = new Date()): void {
  rollover(now);
  spent += usd;
}

export function resetGuard(): void {
  hits.clear();
  keyed.clear();
  day = "";
  spent = 0;
}
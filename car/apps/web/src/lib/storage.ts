import type { AuthState, HistoryItem } from "./types";

const AUTH_KEY = "nlcar_auth";
const HISTORY_KEY = "nlcar_history";
const AUTH_EVENT = "nlcar:auth";
const HISTORY_EVENT = "nlcar:history";

let cachedAuthRaw: string | null | undefined = undefined;
let cachedAuth: AuthState | null = null;

const cachedHistoryByKey = new Map<
  string,
  { raw: string | null; items: HistoryItem[] }
>();

function emit(eventName: string): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new Event(eventName));
}

function safeJsonParse<T>(value: string | null): T | null {
  if (!value) return null;
  try {
    return JSON.parse(value) as T;
  } catch {
    return null;
  }
}

export function getAuth(): AuthState | null {
  if (typeof window === "undefined") return null;

  const raw = window.localStorage.getItem(AUTH_KEY);
  if (raw === cachedAuthRaw) return cachedAuth;

  cachedAuthRaw = raw;
  cachedAuth = safeJsonParse<AuthState>(raw);
  return cachedAuth;
}

export function setAuth(next: AuthState | null): void {
  if (typeof window === "undefined") return;
  if (!next) {
    window.localStorage.removeItem(AUTH_KEY);
    cachedAuthRaw = null;
    cachedAuth = null;
    emit(AUTH_EVENT);
    return;
  }
  const raw = JSON.stringify(next);
  window.localStorage.setItem(AUTH_KEY, raw);
  cachedAuthRaw = raw;
  cachedAuth = next;
  emit(AUTH_EVENT);
}

function historyKeyForUser(userId: string | null): string {
  return userId ? `${HISTORY_KEY}:${userId}` : `${HISTORY_KEY}:anon`;
}

export function readHistory(userId: string | null): HistoryItem[] {
  if (typeof window === "undefined") return [];

  const key = historyKeyForUser(userId);
  // anon: sessionStorage (não persiste sem login)
  const raw = userId
    ? window.localStorage.getItem(key)
    : window.sessionStorage.getItem(key);

  const cached = cachedHistoryByKey.get(key);
  if (cached && cached.raw === raw) return cached.items;

  const parsed = safeJsonParse<HistoryItem[]>(raw) ?? [];
  cachedHistoryByKey.set(key, { raw, items: parsed });
  return parsed;
}

export function writeHistory(userId: string | null, items: HistoryItem[]): void {
  if (typeof window === "undefined") return;

  const key = historyKeyForUser(userId);
  const raw = JSON.stringify(items);

  if (userId) {
    window.localStorage.setItem(key, raw);
  } else {
    window.sessionStorage.setItem(key, raw);
  }

  cachedHistoryByKey.set(key, { raw, items });

  emit(HISTORY_EVENT);
}

export function pushHistory(userId: string | null, item: HistoryItem): void {
  const current = readHistory(userId);
  writeHistory(userId, [item, ...current]);
}

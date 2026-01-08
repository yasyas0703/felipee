import type { AdminConfig } from "./types";

const CONFIG_KEY = "nlcar_config";
const CONFIG_EVENT = "nlcar:config";

export const DEFAULT_CONFIG: AdminConfig = {
  demoMode: true,
  serviceFee: 39.9,
  monthlyInterest: 0.049,
  features: {
    consulta: true,
    debitos: true,
    crlv: true,
  },
};

let cachedRaw: string | null = null;
let cachedConfig: AdminConfig = DEFAULT_CONFIG;

function emit(): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new Event(CONFIG_EVENT));
}

function safeJsonParse<T>(value: string | null): T | null {
  if (!value) return null;
  try {
    return JSON.parse(value) as T;
  } catch {
    return null;
  }
}

function sanitize(next: Partial<AdminConfig> | null | undefined): AdminConfig {
  const cfg = { ...DEFAULT_CONFIG, ...(next ?? {}) } as AdminConfig;

  const serviceFee = Number(cfg.serviceFee);
  const monthlyInterest = Number(cfg.monthlyInterest);

  return {
    demoMode: Boolean(cfg.demoMode),
    serviceFee: Number.isFinite(serviceFee) && serviceFee >= 0 ? serviceFee : DEFAULT_CONFIG.serviceFee,
    monthlyInterest:
      Number.isFinite(monthlyInterest) && monthlyInterest >= 0
        ? monthlyInterest
        : DEFAULT_CONFIG.monthlyInterest,
    features: {
      consulta: Boolean(cfg.features?.consulta ?? DEFAULT_CONFIG.features.consulta),
      debitos: Boolean(cfg.features?.debitos ?? DEFAULT_CONFIG.features.debitos),
      crlv: Boolean(cfg.features?.crlv ?? DEFAULT_CONFIG.features.crlv),
    },
  };
}

export function getConfig(): AdminConfig {
  if (typeof window === "undefined") return DEFAULT_CONFIG;

  const raw = window.localStorage.getItem(CONFIG_KEY);
  if (raw === cachedRaw) {
    return cachedConfig;
  }

  const parsed = safeJsonParse<Partial<AdminConfig>>(raw);
  const next = sanitize(parsed);
  cachedRaw = raw;
  cachedConfig = next;
  return next;
}

export function setConfig(next: AdminConfig): void {
  if (typeof window === "undefined") return;
  const sanitized = sanitize(next);
  const raw = JSON.stringify(sanitized);
  window.localStorage.setItem(CONFIG_KEY, raw);
  cachedRaw = raw;
  cachedConfig = sanitized;
  emit();
}

export function resetConfig(): void {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(CONFIG_KEY);
  cachedRaw = null;
  cachedConfig = DEFAULT_CONFIG;
  emit();
}

export const CONFIG_EVENT_NAME = CONFIG_EVENT;

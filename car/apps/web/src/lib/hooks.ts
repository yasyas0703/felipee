"use client";

import { useSyncExternalStore } from "react";
import type { AdminConfig, AuthState, HistoryItem } from "./types";
import { CONFIG_EVENT_NAME, getConfig } from "./config";
import { getAuth, readHistory } from "./storage";

const EMPTY_HISTORY: HistoryItem[] = [];

function subscribeTo(eventNames: string[], onStoreChange: () => void): () => void {
  const handler = () => onStoreChange();

  for (const name of eventNames) {
    window.addEventListener(name, handler);
  }
  window.addEventListener("storage", handler);

  return () => {
    for (const name of eventNames) {
      window.removeEventListener(name, handler);
    }
    window.removeEventListener("storage", handler);
  };
}

export function useAuth(): AuthState | null {
  return useSyncExternalStore(
    (onStoreChange) => {
      if (typeof window === "undefined") return () => {};
      return subscribeTo(["nlcar:auth"], onStoreChange);
    },
    () => getAuth(),
    () => null,
  );
}

export function useHistory(userId: string | null): HistoryItem[] {
  return useSyncExternalStore(
    (onStoreChange) => {
      if (typeof window === "undefined") return () => {};
      return subscribeTo(["nlcar:history"], onStoreChange);
    },
    () => readHistory(userId),
    () => EMPTY_HISTORY,
  );
}

export function useConfig(): AdminConfig {
  return useSyncExternalStore(
    (onStoreChange) => {
      if (typeof window === "undefined") return () => {};
      return subscribeTo([CONFIG_EVENT_NAME], onStoreChange);
    },
    () => getConfig(),
    () => getConfig(),
  );
}

import { DEFAULT_STATE } from "@/lib/defaults";
import type { AppState } from "@/lib/types";
import { sanitizeAppState } from "@/lib/validate";

export const STORAGE_KEY = "fantasy-kingdom-creator-state";
export const STATE_VERSION = 1;

export function migrateState(raw: unknown): AppState {
  const sanitized = sanitizeAppState(raw);
  return {
    ...sanitized,
    version: STATE_VERSION,
  };
}

export function loadState(): AppState {
  if (typeof window === "undefined") {
    return { ...DEFAULT_STATE, version: STATE_VERSION };
  }

  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (!stored) {
      return { ...DEFAULT_STATE, version: STATE_VERSION };
    }

    const parsed: unknown = JSON.parse(stored);
    return migrateState(parsed);
  } catch {
    return { ...DEFAULT_STATE, version: STATE_VERSION };
  }
}

export function saveState(state: AppState): void {
  if (typeof window === "undefined") {
    return;
  }

  try {
    const safeState = migrateState(state);
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(safeState));
  } catch {
    // localStorage may be unavailable (private mode, quota, or disabled)
  }
}

export function clearState(): void {
  if (typeof window === "undefined") {
    return;
  }

  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // localStorage may be unavailable (private mode, quota, or disabled)
  }
}

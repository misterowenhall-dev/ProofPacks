import { DEFAULT_STATE } from "@/lib/defaults";
import { isAppState, sanitizeAppState } from "@/lib/validate";
import type { AppState } from "@/lib/types";

export const STORAGE_KEY = "fantasy-kingdom-creator-state";
export const STATE_VERSION = 1;

function cloneDefaultState(): AppState {
  return {
    version: STATE_VERSION,
    worldSettings: {
      worldName: DEFAULT_STATE.worldSettings.worldName,
      calendar: {
        months: DEFAULT_STATE.worldSettings.calendar.months.map((month) => ({ ...month })),
        weekdays: DEFAULT_STATE.worldSettings.calendar.weekdays.map((weekday) => ({ ...weekday })),
      },
      eras: DEFAULT_STATE.worldSettings.eras.map((era) => ({ ...era })),
    },
    kingdoms: [],
    events: [],
  };
}

export function migrateState(raw: unknown): AppState {
  const sanitized = sanitizeAppState(raw);

  return {
    ...sanitized,
    version: STATE_VERSION,
  };
}

function canUseStorage(): boolean {
  return typeof window !== "undefined" && typeof window.localStorage !== "undefined";
}

export function loadState(): AppState {
  if (!canUseStorage()) {
    return cloneDefaultState();
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return cloneDefaultState();
    }

    const parsed: unknown = JSON.parse(raw);

    if (!isAppState(parsed)) {
      return migrateState(parsed);
    }

    return migrateState(parsed);
  } catch {
    return cloneDefaultState();
  }
}

export function saveState(state: AppState): void {
  if (!canUseStorage()) {
    return;
  }

  try {
    const safeState = migrateState(state);
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(safeState));
  } catch {
    // Ignore storage failures (quota/private mode/unavailable storage).
  }
}

export function clearState(): void {
  if (!canUseStorage()) {
    return;
  }

  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore storage failures (quota/private mode/unavailable storage).
  }
}

import { DEFAULT_STATE } from "@/lib/defaults";
import type {
  AppState,
  CalendarMonth,
  CalendarWeekday,
  Era,
  Kingdom,
  TimelineEvent,
  WorldSettings,
} from "@/lib/types";

export const STORAGE_KEY = "fantasy-kingdom-creator-state";
export const STATE_VERSION = 1;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function toStringOrFallback(value: unknown, fallback: string): string {
  return typeof value === "string" && value.trim().length > 0 ? value : fallback;
}

function toIntegerOrFallback(value: unknown, fallback: number): number {
  return typeof value === "number" && Number.isInteger(value) ? value : fallback;
}

function toNumberOrFallback(value: unknown, fallback: number): number {
  return typeof value === "number" && Number.isFinite(value) ? value : fallback;
}

function toBooleanOrFallback(value: unknown, fallback: boolean): boolean {
  return typeof value === "boolean" ? value : fallback;
}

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

function migrateMonths(raw: unknown): CalendarMonth[] {
  if (!Array.isArray(raw)) {
    return DEFAULT_STATE.worldSettings.calendar.months.map((month) => ({ ...month }));
  }

  const migrated = raw
    .map((item): CalendarMonth | null => {
      if (!isRecord(item)) {
        return null;
      }

      const name = toStringOrFallback(item.name, "");
      const days = toIntegerOrFallback(item.days, -1);

      if (name.length === 0 || days < 1) {
        return null;
      }

      return { name, days };
    })
    .filter((item): item is CalendarMonth => item !== null);

  return migrated.length > 0
    ? migrated
    : DEFAULT_STATE.worldSettings.calendar.months.map((month) => ({ ...month }));
}

function migrateWeekdays(raw: unknown): CalendarWeekday[] {
  if (!Array.isArray(raw)) {
    return DEFAULT_STATE.worldSettings.calendar.weekdays.map((weekday) => ({ ...weekday }));
  }

  const migrated = raw
    .map((item): CalendarWeekday | null => {
      if (!isRecord(item)) {
        return null;
      }

      const name = toStringOrFallback(item.name, "");
      if (name.length === 0) {
        return null;
      }

      return { name };
    })
    .filter((item): item is CalendarWeekday => item !== null);

  return migrated.length > 0
    ? migrated
    : DEFAULT_STATE.worldSettings.calendar.weekdays.map((weekday) => ({ ...weekday }));
}

function migrateEras(raw: unknown): Era[] {
  if (!Array.isArray(raw)) {
    return DEFAULT_STATE.worldSettings.eras.map((era) => ({ ...era }));
  }

  const migrated = raw
    .map((item): Era | null => {
      if (!isRecord(item)) {
        return null;
      }

      const id = toStringOrFallback(item.id, "");
      const name = toStringOrFallback(item.name, "");
      const startYear = toIntegerOrFallback(item.startYear, Number.NaN);
      const endYear = toIntegerOrFallback(item.endYear, Number.NaN);
      const resetYearToZero = toBooleanOrFallback(item.resetYearToZero, false);

      if (
        id.length === 0 ||
        name.length === 0 ||
        !Number.isInteger(startYear) ||
        !Number.isInteger(endYear)
      ) {
        return null;
      }

      return {
        id,
        name,
        startYear,
        endYear,
        resetYearToZero,
      };
    })
    .filter((item): item is Era => item !== null);

  return migrated.length > 0 ? migrated : DEFAULT_STATE.worldSettings.eras.map((era) => ({ ...era }));
}

function migrateWorldSettings(raw: unknown): WorldSettings {
  if (!isRecord(raw)) {
    return cloneDefaultState().worldSettings;
  }

  const worldName = toStringOrFallback(raw.worldName, DEFAULT_STATE.worldSettings.worldName);

  const calendarRaw = isRecord(raw.calendar) ? raw.calendar : {};
  const months = migrateMonths(calendarRaw.months);
  const weekdays = migrateWeekdays(calendarRaw.weekdays);

  const eras = migrateEras(raw.eras);

  return {
    worldName,
    calendar: {
      months,
      weekdays,
    },
    eras,
  };
}

function migrateKingdoms(raw: unknown): Kingdom[] {
  if (!Array.isArray(raw)) {
    return [];
  }

  return raw
    .map((item): Kingdom | null => {
      if (!isRecord(item)) {
        return null;
      }

      const id = toStringOrFallback(item.id, "");
      const name = toStringOrFallback(item.name, "");
      if (id.length === 0 || name.length === 0) {
        return null;
      }

      const capital = toStringOrFallback(item.capital, "");
      const governmentType = toStringOrFallback(item.governmentType, "");
      const population = Math.max(0, toNumberOrFallback(item.population, 0));
      const traits = Array.isArray(item.traits)
        ? item.traits.filter((trait): trait is string => typeof trait === "string" && trait.length > 0)
        : [];
      const description = typeof item.description === "string" ? item.description : "";
      const createdAt = toNumberOrFallback(item.createdAt, 0);

      return {
        id,
        name,
        capital,
        governmentType,
        population,
        traits,
        description,
        createdAt,
      };
    })
    .filter((item): item is Kingdom => item !== null);
}

function migrateEvents(raw: unknown, eras: Era[]): TimelineEvent[] {
  if (!Array.isArray(raw)) {
    return [];
  }

  const fallbackEraId = eras[0]?.id ?? DEFAULT_STATE.worldSettings.eras[0]?.id ?? "era-1";

  return raw
    .map((item): TimelineEvent | null => {
      if (!isRecord(item)) {
        return null;
      }

      const id = toStringOrFallback(item.id, "");
      const title = toStringOrFallback(item.title, "");
      if (id.length === 0 || title.length === 0) {
        return null;
      }

      const description = typeof item.description === "string" ? item.description : "";
      const eraId = toStringOrFallback(item.eraId, fallbackEraId);
      const year = toIntegerOrFallback(item.year, 0);
      const month = toIntegerOrFallback(item.month, 0);
      const day = toIntegerOrFallback(item.day, 1);
      const kingdomsInvolved = Array.isArray(item.kingdomsInvolved)
        ? item.kingdomsInvolved.filter(
            (kingdomId): kingdomId is string => typeof kingdomId === "string" && kingdomId.length > 0,
          )
        : [];
      const createdAt = toNumberOrFallback(item.createdAt, 0);

      return {
        id,
        title,
        description,
        eraId,
        year,
        month,
        day,
        kingdomsInvolved,
        createdAt,
      };
    })
    .filter((item): item is TimelineEvent => item !== null);
}

export function migrateState(raw: unknown): AppState {
  const fallback = cloneDefaultState();

  if (!isRecord(raw)) {
    return fallback;
  }

  const worldSettings = migrateWorldSettings(raw.worldSettings);
  const kingdoms = migrateKingdoms(raw.kingdoms);
  const events = migrateEvents(raw.events, worldSettings.eras);

  return {
    version: STATE_VERSION,
    worldSettings,
    kingdoms,
    events,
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

    return migrateState(JSON.parse(raw));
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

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

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

export function isAppState(value: unknown): value is AppState {
  if (!isRecord(value)) {
    return false;
  }

  return (
    typeof value.version === "number" &&
    isRecord(value.worldSettings) &&
    Array.isArray(value.kingdoms) &&
    Array.isArray(value.events)
  );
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

function cloneDefaultWorldSettings(): WorldSettings {
  return {
    worldName: DEFAULT_STATE.worldSettings.worldName,
    calendar: {
      months: DEFAULT_STATE.worldSettings.calendar.months.map((month) => ({ ...month })),
      weekdays: DEFAULT_STATE.worldSettings.calendar.weekdays.map((weekday) => ({ ...weekday })),
    },
    eras: DEFAULT_STATE.worldSettings.eras.map((era) => ({ ...era })),
  };
}

function cloneDefaultState(): AppState {
  return {
    version: DEFAULT_STATE.version,
    worldSettings: cloneDefaultWorldSettings(),
    kingdoms: [],
    events: [],
  };
}

function sanitizeMonths(raw: unknown): CalendarMonth[] {
  if (!Array.isArray(raw)) {
    return cloneDefaultWorldSettings().calendar.months;
  }

  const months = raw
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

  return months.length > 0 ? months : cloneDefaultWorldSettings().calendar.months;
}

function sanitizeWeekdays(raw: unknown): CalendarWeekday[] {
  if (!Array.isArray(raw)) {
    return cloneDefaultWorldSettings().calendar.weekdays;
  }

  const weekdays = raw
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

  return weekdays.length > 0 ? weekdays : cloneDefaultWorldSettings().calendar.weekdays;
}

function sanitizeEras(raw: unknown): Era[] {
  if (!Array.isArray(raw)) {
    return cloneDefaultWorldSettings().eras;
  }

  const eras = raw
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

  return eras.length > 0 ? eras : cloneDefaultWorldSettings().eras;
}

export function sanitizeWorldSettings(raw: unknown): WorldSettings {
  if (!isRecord(raw)) {
    return cloneDefaultWorldSettings();
  }

  const worldName = toStringOrFallback(raw.worldName, DEFAULT_STATE.worldSettings.worldName);
  const calendarRaw = isRecord(raw.calendar) ? raw.calendar : {};

  return {
    worldName,
    calendar: {
      months: sanitizeMonths(calendarRaw.months),
      weekdays: sanitizeWeekdays(calendarRaw.weekdays),
    },
    eras: sanitizeEras(raw.eras),
  };
}

export function sanitizeKingdom(raw: unknown): Kingdom | null {
  if (!isRecord(raw)) {
    return null;
  }

  const id = toStringOrFallback(raw.id, "");
  const name = toStringOrFallback(raw.name, "");
  if (id.length === 0 || name.length === 0) {
    return null;
  }

  return {
    id,
    name,
    capital: toStringOrFallback(raw.capital, ""),
    governmentType: toStringOrFallback(raw.governmentType, ""),
    population: Math.max(0, toNumberOrFallback(raw.population, 0)),
    traits: Array.isArray(raw.traits)
      ? raw.traits.filter((trait): trait is string => typeof trait === "string" && trait.length > 0)
      : [],
    description: typeof raw.description === "string" ? raw.description : "",
    createdAt: toNumberOrFallback(raw.createdAt, 0),
  };
}

export function sanitizeTimelineEvent(raw: unknown, fallbackEraId: string): TimelineEvent | null {
  if (!isRecord(raw)) {
    return null;
  }

  const id = toStringOrFallback(raw.id, "");
  const title = toStringOrFallback(raw.title, "");
  if (id.length === 0 || title.length === 0) {
    return null;
  }

  return {
    id,
    title,
    description: typeof raw.description === "string" ? raw.description : "",
    eraId: toStringOrFallback(raw.eraId, fallbackEraId),
    year: toIntegerOrFallback(raw.year, 0),
    month: toIntegerOrFallback(raw.month, 0),
    day: toIntegerOrFallback(raw.day, 1),
    kingdomsInvolved: Array.isArray(raw.kingdomsInvolved)
      ? raw.kingdomsInvolved.filter(
          (kingdomId): kingdomId is string => typeof kingdomId === "string" && kingdomId.length > 0,
        )
      : [],
    createdAt: toNumberOrFallback(raw.createdAt, 0),
  };
}

export function sanitizeAppState(value: unknown): AppState {
  if (!isRecord(value)) {
    return cloneDefaultState();
  }

  const worldSettings = sanitizeWorldSettings(value.worldSettings);

  const kingdoms = Array.isArray(value.kingdoms)
    ? value.kingdoms
        .map((kingdom) => sanitizeKingdom(kingdom))
        .filter((kingdom): kingdom is Kingdom => kingdom !== null)
    : [];

  const fallbackEraId = worldSettings.eras[0]?.id ?? DEFAULT_STATE.worldSettings.eras[0]?.id ?? "era-1";
  const events = Array.isArray(value.events)
    ? value.events
        .map((event) => sanitizeTimelineEvent(event, fallbackEraId))
        .filter((event): event is TimelineEvent => event !== null)
    : [];

  return {
    version:
      typeof value.version === "number" && Number.isFinite(value.version)
        ? value.version
        : DEFAULT_STATE.version,
    worldSettings,
    kingdoms,
    events,
  };
}

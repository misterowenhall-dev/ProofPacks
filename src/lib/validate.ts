import { DEFAULT_STATE } from "@/lib/defaults";
import type {
  AppState,
  Era,
  Kingdom,
  KingdomRelationship,
  KingdomRelationshipType,
  TimelineEvent,
  WorldSettings,
} from "@/lib/types";

const RELATIONSHIP_TYPES: KingdomRelationshipType[] = [
  "ally",
  "enemy",
  "neutral",
  "trade",
  "vassal",
];

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isString(value: unknown): value is string {
  return typeof value === "string";
}

function isNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value);
}

function sanitizeString(value: unknown, fallback = ""): string {
  return isString(value) ? value : fallback;
}

function sanitizeNumber(value: unknown, fallback = 0): number {
  return isNumber(value) ? value : fallback;
}

function sanitizeStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) {
    return [];
  }

  return value.filter(isString).map((item) => item.trim()).filter((item) => item.length > 0);
}

function sanitizeEra(value: unknown, fallback: Era): Era {
  if (!isRecord(value)) {
    return fallback;
  }

  const startYear = sanitizeNumber(value.startYear, fallback.startYear);
  const endYear = sanitizeNumber(value.endYear, fallback.endYear);

  return {
    id: sanitizeString(value.id, fallback.id),
    name: sanitizeString(value.name, fallback.name),
    startYear: Math.min(startYear, endYear),
    endYear: Math.max(startYear, endYear),
    resetYearToZero:
      typeof value.resetYearToZero === "boolean" ? value.resetYearToZero : fallback.resetYearToZero,
  };
}

function sanitizeWorldSettings(value: unknown): WorldSettings {
  const fallback = DEFAULT_STATE.worldSettings;
  if (!isRecord(value)) {
    return fallback;
  }

  const calendar = isRecord(value.calendar) ? value.calendar : {};

  const months = Array.isArray(calendar.months)
    ? calendar.months
        .filter(isRecord)
        .map((month) => ({
          name: sanitizeString(month.name, "Month"),
          days: Math.max(1, sanitizeNumber(month.days, 30)),
        }))
    : fallback.calendar.months;

  const weekdays = Array.isArray(calendar.weekdays)
    ? calendar.weekdays
        .filter(isRecord)
        .map((weekday) => ({
          name: sanitizeString(weekday.name, "Day"),
        }))
    : fallback.calendar.weekdays;

  const eras = Array.isArray(value.eras)
    ? value.eras
        .filter(isRecord)
        .map((era, index) => sanitizeEra(era, fallback.eras[index] ?? fallback.eras[0]))
        .filter((era) => era.id.length > 0)
    : fallback.eras;

  return {
    worldName: sanitizeString(value.worldName, fallback.worldName),
    calendar: {
      months: months.length > 0 ? months : fallback.calendar.months,
      weekdays: weekdays.length > 0 ? weekdays : fallback.calendar.weekdays,
    },
    eras,
  };
}

function sanitizeKingdom(value: unknown): Kingdom | null {
  if (!isRecord(value)) {
    return null;
  }

  const id = sanitizeString(value.id);
  if (id.length === 0) {
    return null;
  }

  return {
    id,
    name: sanitizeString(value.name, "Unnamed Kingdom"),
    capital: sanitizeString(value.capital, ""),
    governmentType: sanitizeString(value.governmentType, ""),
    population: Math.max(0, sanitizeNumber(value.population, 0)),
    traits: sanitizeStringArray(value.traits),
    description: sanitizeString(value.description, ""),
    createdAt: sanitizeNumber(value.createdAt, Date.now()),
  };
}

function sanitizeTimelineEvent(value: unknown): TimelineEvent | null {
  if (!isRecord(value)) {
    return null;
  }

  const id = sanitizeString(value.id);
  const eraId = sanitizeString(value.eraId);
  if (id.length === 0 || eraId.length === 0) {
    return null;
  }

  return {
    id,
    title: sanitizeString(value.title, "Untitled Event"),
    description: sanitizeString(value.description, ""),
    eraId,
    year: sanitizeNumber(value.year, 0),
    month: sanitizeNumber(value.month, 0),
    day: Math.max(1, sanitizeNumber(value.day, 1)),
    kingdomsInvolved: sanitizeStringArray(value.kingdomsInvolved),
    createdAt: sanitizeNumber(value.createdAt, Date.now()),
  };
}

function sanitizeRelationship(value: unknown, kingdomIds: Set<string>): KingdomRelationship | null {
  if (!isRecord(value)) {
    return null;
  }

  const id = sanitizeString(value.id);
  const kingdomAId = sanitizeString(value.kingdomAId);
  const kingdomBId = sanitizeString(value.kingdomBId);
  const type = sanitizeString(value.type) as KingdomRelationshipType;

  if (id.length === 0 || kingdomAId.length === 0 || kingdomBId.length === 0) {
    return null;
  }
  if (kingdomAId === kingdomBId) {
    return null;
  }
  if (!kingdomIds.has(kingdomAId) || !kingdomIds.has(kingdomBId)) {
    return null;
  }
  if (!RELATIONSHIP_TYPES.includes(type)) {
    return null;
  }

  const description = sanitizeString(value.description);

  return {
    id,
    kingdomAId,
    kingdomBId,
    type,
    description: description.length > 0 ? description : undefined,
    createdAt: sanitizeNumber(value.createdAt, Date.now()),
  };
}

export function isAppState(value: unknown): value is AppState {
  if (!isRecord(value)) {
    return false;
  }

  return (
    isNumber(value.version) &&
    isRecord(value.worldSettings) &&
    Array.isArray(value.kingdoms) &&
    Array.isArray(value.events) &&
    Array.isArray(value.relationships)
  );
}

export function sanitizeAppState(value: unknown): AppState {
  const state = isRecord(value) ? value : {};

  const worldSettings = sanitizeWorldSettings(state.worldSettings);
  const kingdoms = Array.isArray(state.kingdoms)
    ? state.kingdoms.map(sanitizeKingdom).filter((kingdom): kingdom is Kingdom => kingdom !== null)
    : [];
  const kingdomIdSet = new Set(kingdoms.map((kingdom) => kingdom.id));

  const events = Array.isArray(state.events)
    ? state.events
        .map(sanitizeTimelineEvent)
        .filter((eventItem): eventItem is TimelineEvent => eventItem !== null)
        .map((eventItem) => ({
          ...eventItem,
          kingdomsInvolved: eventItem.kingdomsInvolved.filter((kingdomId) =>
            kingdomIdSet.has(kingdomId),
          ),
        }))
    : [];

  const relationships = Array.isArray(state.relationships)
    ? state.relationships
        .map((relationship) => sanitizeRelationship(relationship, kingdomIdSet))
        .filter((relationship): relationship is KingdomRelationship => relationship !== null)
    : [];

  return {
    version: sanitizeNumber(state.version, DEFAULT_STATE.version),
    worldSettings,
    kingdoms,
    events,
    relationships,
  };
}

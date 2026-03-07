export type CalendarMonth = {
  name: string;
  days: number;
};

export type CalendarWeekday = {
  name: string;
};

export type Calendar = {
  months: CalendarMonth[];
  weekdays: CalendarWeekday[];
};

export type Era = {
  id: string;
  name: string;
  startYear: number;
  endYear: number;
  resetYearToZero: boolean;
};

export type WorldSettings = {
  worldName: string;
  calendar: Calendar;
  eras: Era[];
};

export type Kingdom = {
  id: string;
  name: string;
  capital: string;
  governmentType: string;
  population: number;
  traits: string[];
  description: string;
  createdAt: number;
};

export type TimelineEvent = {
  id: string;
  title: string;
  description: string;
  eraId: string;
  year: number;
  month: number;
  day: number;
  kingdomsInvolved: string[];
  createdAt: number;
};

export type KingdomRelationshipType = "ally" | "enemy" | "neutral" | "trade" | "vassal";

export type KingdomRelationship = {
  id: string;
  kingdomAId: string;
  kingdomBId: string;
  type: KingdomRelationshipType;
  description?: string;
  createdAt: number;
};

export type AppState = {
  version: number;
  worldSettings: WorldSettings;
  kingdoms: Kingdom[];
  events: TimelineEvent[];
  relationships: KingdomRelationship[];
};

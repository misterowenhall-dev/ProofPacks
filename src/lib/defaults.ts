import type { AppState } from "@/lib/types";

export const DEFAULT_STATE: AppState = {
  version: 1,
  worldSettings: {
    worldName: "New World",
    calendar: {
      months: [
        { name: "Dawn", days: 30 },
        { name: "Ember", days: 30 },
        { name: "Frost", days: 30 },
        { name: "Storm", days: 30 },
      ],
      weekdays: [
        { name: "Sunsday" },
        { name: "Moonsday" },
        { name: "Earthsday" },
        { name: "Windsday" },
        { name: "Firesday" },
      ],
    },
    eras: [
      {
        id: "era-1",
        name: "Age of Dawn",
        startYear: 0,
        endYear: 1000,
        resetYearToZero: true,
      },
      {
        id: "era-2",
        name: "Age of Kingdoms",
        startYear: 1000,
        endYear: 3000,
        resetYearToZero: false,
      },
    ],
  },
  kingdoms: [],
  events: [],
};

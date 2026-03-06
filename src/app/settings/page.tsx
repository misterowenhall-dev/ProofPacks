"use client";

import { ImportExportControls } from "@/components/import-export-controls";
import { useAppState } from "@/state/AppStateProvider";
import type { WorldSettings } from "@/lib/types";

const EXAMPLE_SETTINGS: WorldSettings = {
  worldName: "Shattered Realms",
  calendar: {
    months: [
      { name: "Ashfall", days: 28 },
      { name: "High Sun", days: 35 },
      { name: "Duskmire", days: 31 },
      { name: "Long Night", days: 40 },
    ],
    weekdays: [
      { name: "Goldday" },
      { name: "Grayday" },
      { name: "Tideday" },
      { name: "Stoneday" },
      { name: "Starfall" },
    ],
  },
  eras: [
    {
      id: "era-fall",
      name: "Era of Falling Crowns",
      startYear: -200,
      endYear: 500,
      resetYearToZero: false,
    },
    {
      id: "era-flame",
      name: "Era of Ember Thrones",
      startYear: 500,
      endYear: 2200,
      resetYearToZero: true,
    },
  ],
};

export default function SettingsPage() {
  const { state, actions } = useAppState();
  const { worldSettings } = state;

  return (
    <section className="space-y-4">
      <h2 className="text-2xl font-semibold">World Settings</h2>
      <button
        type="button"
        className="border px-3 py-1"
        onClick={() => actions.setWorldSettings(EXAMPLE_SETTINGS)}
      >
        Apply Example Settings
      </button>

      <div>
        <h3 className="text-lg font-semibold">World Name</h3>
        <p>{worldSettings.worldName}</p>
      </div>

      <div>
        <h3 className="text-lg font-semibold">Calendar Months</h3>
        <ul className="list-disc pl-6">
          {worldSettings.calendar.months.map((month, index) => (
            <li key={`${month.name}-${index}`}>
              {month.name} ({month.days} days)
            </li>
          ))}
        </ul>
      </div>

      <div>
        <h3 className="text-lg font-semibold">Weekdays</h3>
        <ul className="list-disc pl-6">
          {worldSettings.calendar.weekdays.map((weekday, index) => (
            <li key={`${weekday.name}-${index}`}>{weekday.name}</li>
          ))}
        </ul>
      </div>

      <div>
        <h3 className="text-lg font-semibold">Eras</h3>
        <ul className="list-disc pl-6">
          {worldSettings.eras.map((era) => (
            <li key={era.id}>
              {era.name} ({era.id}) | {era.startYear} to {era.endYear} | reset year to zero: {String(era.resetYearToZero)}
            </li>
          ))}
        </ul>
      </div>

      <ImportExportControls />
    </section>
  );
}

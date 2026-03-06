"use client";

import { ImportExportControls } from "@/components/import-export-controls";
import { useAppState } from "@/state/AppStateProvider";
import type { Era, WorldSettings } from "@/lib/types";

export default function SettingsPage() {
  const { state, actions } = useAppState();
  const { worldSettings } = state;

  const updateWorldSettings = (updater: (current: WorldSettings) => WorldSettings) => {
    actions.setWorldSettings(updater(worldSettings));
  };

  const updateMonthName = (index: number, name: string) => {
    updateWorldSettings((current) => ({
      ...current,
      calendar: {
        ...current.calendar,
        months: current.calendar.months.map((month, monthIndex) =>
          monthIndex === index ? { ...month, name } : month,
        ),
      },
    }));
  };

  const updateMonthDays = (index: number, nextValue: string) => {
    const parsed = Number.parseInt(nextValue, 10);
    const days = Number.isFinite(parsed) ? Math.max(1, parsed) : 1;

    updateWorldSettings((current) => ({
      ...current,
      calendar: {
        ...current.calendar,
        months: current.calendar.months.map((month, monthIndex) =>
          monthIndex === index ? { ...month, days } : month,
        ),
      },
    }));
  };

  const updateWeekdayName = (index: number, name: string) => {
    updateWorldSettings((current) => ({
      ...current,
      calendar: {
        ...current.calendar,
        weekdays: current.calendar.weekdays.map((weekday, weekdayIndex) =>
          weekdayIndex === index ? { ...weekday, name } : weekday,
        ),
      },
    }));
  };

  const updateEra = (index: number, updater: (era: Era) => Era) => {
    updateWorldSettings((current) => ({
      ...current,
      eras: current.eras.map((era, eraIndex) => (eraIndex === index ? updater(era) : era)),
    }));
  };

  const updateEraStartYear = (index: number, nextValue: string) => {
    const parsed = Number.parseInt(nextValue, 10);
    const startYear = Number.isFinite(parsed) ? parsed : 0;

    updateEra(index, (era) => ({
      ...era,
      startYear,
      endYear: Math.max(era.endYear, startYear),
    }));
  };

  const updateEraEndYear = (index: number, nextValue: string) => {
    const parsed = Number.parseInt(nextValue, 10);
    const endYear = Number.isFinite(parsed) ? parsed : 0;

    updateEra(index, (era) => ({
      ...era,
      startYear: Math.min(era.startYear, endYear),
      endYear,
    }));
  };

  return (
    <section className="space-y-4">
      <h2 className="text-2xl font-semibold">World Settings</h2>

      <div>
        <h3 className="text-lg font-semibold">World</h3>
        <label className="block">
          <span className="mr-2">World Name</span>
          <input
            className="border px-2 py-1"
            value={worldSettings.worldName}
            onChange={(event) =>
              updateWorldSettings((current) => ({
                ...current,
                worldName: event.target.value,
              }))
            }
          />
        </label>
      </div>

      <div>
        <h3 className="text-lg font-semibold">Calendar</h3>
        <ul className="space-y-2">
          {worldSettings.calendar.months.map((month, index) => (
            <li key={`month-${index}`} className="border p-2">
              <label className="mr-2">
                <span className="mr-1">Name</span>
                <input
                  className="border px-2 py-1"
                  value={month.name}
                  onChange={(event) => updateMonthName(index, event.target.value)}
                />
              </label>
              <label>
                <span className="mr-1">Days</span>
                <input
                  className="border px-2 py-1"
                  type="number"
                  min={1}
                  value={month.days}
                  onChange={(event) => updateMonthDays(index, event.target.value)}
                />
              </label>
            </li>
          ))}
        </ul>
      </div>

      <div>
        <h3 className="text-lg font-semibold">Weekdays</h3>
        <ul className="space-y-2">
          {worldSettings.calendar.weekdays.map((weekday, index) => (
            <li key={`weekday-${index}`}>
              <label>
                <span className="mr-2">Weekday {index + 1}</span>
                <input
                  className="border px-2 py-1"
                  value={weekday.name}
                  onChange={(event) => updateWeekdayName(index, event.target.value)}
                />
              </label>
            </li>
          ))}
        </ul>
      </div>

      <div>
        <h3 className="text-lg font-semibold">Eras</h3>
        <ul className="space-y-2">
          {worldSettings.eras.map((era, index) => (
            <li key={era.id} className="border p-2 space-y-2">
              <div>
                <label>
                  <span className="mr-2">Name</span>
                  <input
                    className="border px-2 py-1"
                    value={era.name}
                    onChange={(event) =>
                      updateEra(index, (currentEra) => ({ ...currentEra, name: event.target.value }))
                    }
                  />
                </label>
              </div>
              <div>
                <label className="mr-2">
                  <span className="mr-1">Start Year</span>
                  <input
                    className="border px-2 py-1"
                    type="number"
                    value={era.startYear}
                    onChange={(event) => updateEraStartYear(index, event.target.value)}
                  />
                </label>
                <label>
                  <span className="mr-1">End Year</span>
                  <input
                    className="border px-2 py-1"
                    type="number"
                    value={era.endYear}
                    onChange={(event) => updateEraEndYear(index, event.target.value)}
                  />
                </label>
              </div>
              <label>
                <span className="mr-2">Reset Year To Zero</span>
                <input
                  type="checkbox"
                  checked={era.resetYearToZero}
                  onChange={(event) =>
                    updateEra(index, (currentEra) => ({
                      ...currentEra,
                      resetYearToZero: event.target.checked,
                    }))
                  }
                />
              </label>
              <p className="text-sm">ID: {era.id}</p>
            </li>
          ))}
        </ul>
      </div>

      <ImportExportControls />
    </section>
  );
}

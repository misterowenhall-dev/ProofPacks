"use client";

import { makeId } from "@/lib/id";
import { PageShell } from "@/components/page-shell";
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

  const addMonth = () => {
    updateWorldSettings((current) => ({
      ...current,
      calendar: {
        ...current.calendar,
        months: [...current.calendar.months, { name: "New Month", days: 30 }],
      },
    }));
  };

  const removeMonth = (index: number) => {
    updateWorldSettings((current) => {
      if (current.calendar.months.length <= 1) {
        return current;
      }

      return {
        ...current,
        calendar: {
          ...current.calendar,
          months: current.calendar.months.filter((_, monthIndex) => monthIndex !== index),
        },
      };
    });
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

  const addWeekday = () => {
    updateWorldSettings((current) => ({
      ...current,
      calendar: {
        ...current.calendar,
        weekdays: [...current.calendar.weekdays, { name: "New Day" }],
      },
    }));
  };

  const removeWeekday = (index: number) => {
    updateWorldSettings((current) => {
      if (current.calendar.weekdays.length <= 1) {
        return current;
      }

      return {
        ...current,
        calendar: {
          ...current.calendar,
          weekdays: current.calendar.weekdays.filter((_, weekdayIndex) => weekdayIndex !== index),
        },
      };
    });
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

  const addEra = () => {
    updateWorldSettings((current) => ({
      ...current,
      eras: [
        ...current.eras,
        {
          id: makeId(),
          name: "New Era",
          startYear: 0,
          endYear: 100,
          resetYearToZero: false,
        },
      ],
    }));
  };

  const removeEra = (index: number) => {
    updateWorldSettings((current) => ({
      ...current,
      eras: current.eras.filter((_, eraIndex) => eraIndex !== index),
    }));
  };

  return (
    <PageShell
      title="World Settings"
      intro="Define your world name, calendar structure, and timeline eras."
    >

      <div className="panel space-y-3">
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

      <div className="panel space-y-3">
        <h3 className="text-lg font-semibold">Calendar</h3>
        <button type="button" className="mb-2 border px-2 py-1" onClick={addMonth}>
          Add Month
        </button>
        {worldSettings.calendar.months.length === 0 ? (
          <p className="empty-state">No months configured yet.</p>
        ) : (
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
                <button
                  type="button"
                  className="ml-2 border px-2 py-1"
                  onClick={() => removeMonth(index)}
                  disabled={worldSettings.calendar.months.length <= 1}
                >
                  Remove
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="panel space-y-3">
        <h3 className="text-lg font-semibold">Weekdays</h3>
        <button type="button" className="mb-2 border px-2 py-1" onClick={addWeekday}>
          Add Weekday
        </button>
        {worldSettings.calendar.weekdays.length === 0 ? (
          <p className="empty-state">No weekdays configured yet.</p>
        ) : (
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
                <button
                  type="button"
                  className="ml-2 border px-2 py-1"
                  onClick={() => removeWeekday(index)}
                  disabled={worldSettings.calendar.weekdays.length <= 1}
                >
                  Remove
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="panel space-y-3">
        <h3 className="text-lg font-semibold">Eras</h3>
        <button type="button" className="mb-2 border px-2 py-1" onClick={addEra}>
          Add Era
        </button>
        {worldSettings.eras.length === 0 ? (
          <p className="empty-state">No eras configured yet. Add one to organize your timeline.</p>
        ) : (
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
                <button type="button" className="border px-2 py-1" onClick={() => removeEra(index)}>
                  Remove
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </PageShell>
  );
}

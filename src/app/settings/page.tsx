"use client";

import type { ReactNode } from "react";
import { makeId } from "@/lib/id";
import { PageShell } from "@/components/page-shell";
import { useAppState } from "@/state/AppStateProvider";
import type { Era, WorldSettings } from "@/lib/types";

type SectionHeaderProps = {
  title: string;
  description?: string;
  action?: ReactNode;
};

function SectionHeader({ title, description, action }: SectionHeaderProps) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[color:var(--line)] pb-2">
      <div className="space-y-1">
        <h3 className="text-xl font-semibold">{title}</h3>
        {description ? <p className="muted text-sm">{description}</p> : null}
      </div>
      {action ? <div className="flex w-full items-center gap-2 sm:w-auto">{action}</div> : null}
    </div>
  );
}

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
      <div className="section-card space-y-4">
        <SectionHeader
          title="World"
          description="Set the name shown across your worldbuilding workspace."
        />
        <div className="max-w-xl">
          <label className="block space-y-1">
            <span className="text-sm font-semibold">World Name</span>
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
      </div>

      <div className="section-card space-y-4">
        <SectionHeader
          title="Calendar Months"
          description="Months define the structure of your in-world year."
          action={
            <button type="button" className="btn w-full sm:w-auto" onClick={addMonth}>
              Add Month
            </button>
          }
        />
        {worldSettings.calendar.months.length === 0 ? (
          <p className="empty-state">
            No months configured yet. Add at least one month to define your calendar year.
          </p>
        ) : (
          <ul className="grid gap-3 lg:grid-cols-2">
            {worldSettings.calendar.months.map((month, index) => (
              <li key={`month-${index}`} className="panel space-y-3">
                <p className="muted text-xs uppercase tracking-wide">Month {index + 1}</p>
                <label className="block space-y-1">
                  <span className="text-sm font-semibold">Name</span>
                  <input
                    className="border px-2 py-1"
                    value={month.name}
                    onChange={(event) => updateMonthName(index, event.target.value)}
                  />
                </label>
                <label className="block space-y-1">
                  <span className="text-sm font-semibold">Days</span>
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
                  className="btn btn-secondary w-full sm:w-auto"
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

      <div className="section-card space-y-4">
        <SectionHeader
          title="Weekdays"
          description="Edit the sequence of weekdays used by your calendar."
          action={
            <button type="button" className="btn w-full sm:w-auto" onClick={addWeekday}>
              Add Weekday
            </button>
          }
        />
        {worldSettings.calendar.weekdays.length === 0 ? (
          <p className="empty-state">
            No weekdays configured yet. Add weekday names so dates are easier to read.
          </p>
        ) : (
          <ul className="grid gap-3 sm:grid-cols-2">
            {worldSettings.calendar.weekdays.map((weekday, index) => (
              <li key={`weekday-${index}`} className="panel space-y-3">
                <label className="block space-y-1">
                  <span className="text-sm font-semibold">Weekday {index + 1}</span>
                  <input
                    className="border px-2 py-1"
                    value={weekday.name}
                    onChange={(event) => updateWeekdayName(index, event.target.value)}
                  />
                </label>
                <button
                  type="button"
                  className="btn btn-secondary w-full sm:w-auto"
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

      <div className="section-card space-y-4">
        <SectionHeader
          title="Eras"
          description="Use eras to segment your timeline into broad historical periods."
          action={
            <button type="button" className="btn w-full sm:w-auto" onClick={addEra}>
              Add Era
            </button>
          }
        />
        {worldSettings.eras.length === 0 ? (
          <p className="empty-state">No eras configured yet. Add one to organize your timeline.</p>
        ) : (
          <ul className="space-y-2">
            {worldSettings.eras.map((era, index) => (
              <li key={era.id} className="panel space-y-3">
                <p className="muted text-xs uppercase tracking-wide">Era {index + 1}</p>
                <div className="space-y-1">
                  <label className="block space-y-1">
                    <span className="text-sm font-semibold">Name</span>
                    <input
                      className="border px-2 py-1"
                      value={era.name}
                      onChange={(event) =>
                        updateEra(index, (currentEra) => ({ ...currentEra, name: event.target.value }))
                      }
                    />
                  </label>
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <label className="block space-y-1">
                    <span className="text-sm font-semibold">Start Year</span>
                    <input
                      className="border px-2 py-1"
                      type="number"
                      value={era.startYear}
                      onChange={(event) => updateEraStartYear(index, event.target.value)}
                    />
                  </label>
                  <label className="block space-y-1">
                    <span className="text-sm font-semibold">End Year</span>
                    <input
                      className="border px-2 py-1"
                      type="number"
                      value={era.endYear}
                      onChange={(event) => updateEraEndYear(index, event.target.value)}
                    />
                  </label>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <label className="inline-flex items-center gap-2">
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
                    <span className="text-sm font-semibold">Reset Year To Zero</span>
                  </label>
                  <p className="muted text-sm">ID: {era.id}</p>
                </div>
                <div>
                  <button type="button" className="btn btn-secondary w-full sm:w-auto" onClick={() => removeEra(index)}>
                    Remove Era
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </PageShell>
  );
}

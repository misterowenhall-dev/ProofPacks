"use client";

import { useState, type FormEvent } from "react";
import { sortTimelineEventsByDate } from "@/lib/date";
import { makeId } from "@/lib/id";
import { useAppState } from "@/state/AppStateProvider";

type TimelineFormValues = {
  title: string;
  description: string;
  eraId: string;
  year: string;
  month: string;
  day: string;
  kingdomsInvolved: string;
};

type TimelineFormErrors = Partial<Record<keyof TimelineFormValues, string>>;

const INITIAL_FORM: TimelineFormValues = {
  title: "",
  description: "",
  eraId: "",
  year: "0",
  month: "0",
  day: "1",
  kingdomsInvolved: "",
};

export default function TimelinePage() {
  const { state, actions } = useAppState();

  const eras = state.worldSettings.eras;
  const monthLengths = state.worldSettings.calendar.months.map((month) => month.days);
  const sortedEvents = sortTimelineEventsByDate(state.events, eras, monthLengths);

  const [form, setForm] = useState<TimelineFormValues>(() => ({
    ...INITIAL_FORM,
    eraId: eras[0]?.id ?? "",
  }));
  const [errors, setErrors] = useState<TimelineFormErrors>({});

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const nextErrors: TimelineFormErrors = {};
    const title = form.title.trim();
    const eraId = form.eraId;
    const year = Number.parseInt(form.year, 10);
    const month = Number.parseInt(form.month, 10);
    const day = Number.parseInt(form.day, 10);

    if (title.length === 0) {
      nextErrors.title = "Title is required.";
    }

    if (eras.length > 0) {
      const eraExists = eras.some((era) => era.id === eraId);
      if (!eraExists) {
        nextErrors.eraId = "A valid era is required.";
      }
    } else {
      nextErrors.eraId = "Create an era in Settings before adding events.";
    }

    if (!Number.isFinite(year)) {
      nextErrors.year = "Year must be a valid number.";
    }

    if (!Number.isFinite(month)) {
      nextErrors.month = "Month must be a valid number.";
    } else if (month < 0 || month >= monthLengths.length) {
      nextErrors.month = `Month must be between 0 and ${Math.max(monthLengths.length - 1, 0)}.`;
    }

    if (!Number.isFinite(day)) {
      nextErrors.day = "Day must be a valid number.";
    } else if (day < 1) {
      nextErrors.day = "Day must be at least 1.";
    } else if (Number.isFinite(month) && month >= 0 && month < monthLengths.length) {
      const maxDay = monthLengths[month];
      if (day > maxDay) {
        nextErrors.day = `Day cannot exceed ${maxDay} for month ${month}.`;
      }
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    const kingdomsInvolved = form.kingdomsInvolved
      .split(",")
      .map((kingdomId) => kingdomId.trim())
      .filter((kingdomId) => kingdomId.length > 0);

    actions.addEvent({
      id: makeId(),
      title,
      description: form.description.trim(),
      eraId,
      year,
      month,
      day,
      kingdomsInvolved,
      createdAt: Date.now(),
    });

    setErrors({});
    setForm({
      ...INITIAL_FORM,
      eraId: eras[0]?.id ?? "",
    });
  };

  return (
    <section className="space-y-4">
      <h2 className="text-2xl font-semibold">Timeline</h2>

      <div className="border p-3">
        <h3 className="text-lg font-semibold">Create Timeline Event</h3>
        <form className="mt-2 space-y-2" onSubmit={handleSubmit}>
          <label className="block">
            <span className="mr-2">Title</span>
            <input
              className="border px-2 py-1"
              value={form.title}
              onChange={(event) => setForm((prev) => ({ ...prev, title: event.target.value }))}
            />
          </label>
          {errors.title ? <p className="text-red-700">{errors.title}</p> : null}

          <label className="block">
            <span className="mr-2">Description</span>
            <textarea
              className="border px-2 py-1 align-top"
              value={form.description}
              onChange={(event) => setForm((prev) => ({ ...prev, description: event.target.value }))}
            />
          </label>

          <label className="block">
            <span className="mr-2">Era</span>
            <select
              className="border px-2 py-1"
              value={form.eraId}
              onChange={(event) => setForm((prev) => ({ ...prev, eraId: event.target.value }))}
              disabled={eras.length === 0}
            >
              {eras.length === 0 ? <option value="">No eras available</option> : null}
              {eras.map((era) => (
                <option key={era.id} value={era.id}>
                  {era.name}
                </option>
              ))}
            </select>
          </label>
          {errors.eraId ? <p className="text-red-700">{errors.eraId}</p> : null}

          <label className="block">
            <span className="mr-2">Year</span>
            <input
              className="border px-2 py-1"
              type="number"
              value={form.year}
              onChange={(event) => setForm((prev) => ({ ...prev, year: event.target.value }))}
            />
          </label>
          {errors.year ? <p className="text-red-700">{errors.year}</p> : null}

          <label className="block">
            <span className="mr-2">Month (index)</span>
            <input
              className="border px-2 py-1"
              type="number"
              value={form.month}
              onChange={(event) => setForm((prev) => ({ ...prev, month: event.target.value }))}
            />
          </label>
          {errors.month ? <p className="text-red-700">{errors.month}</p> : null}

          <label className="block">
            <span className="mr-2">Day</span>
            <input
              className="border px-2 py-1"
              type="number"
              min={1}
              value={form.day}
              onChange={(event) => setForm((prev) => ({ ...prev, day: event.target.value }))}
            />
          </label>
          {errors.day ? <p className="text-red-700">{errors.day}</p> : null}

          <label className="block">
            <span className="mr-2">Kingdom IDs Involved (comma-separated)</span>
            <input
              className="border px-2 py-1"
              value={form.kingdomsInvolved}
              onChange={(event) =>
                setForm((prev) => ({ ...prev, kingdomsInvolved: event.target.value }))
              }
            />
          </label>

          <button type="submit" className="border px-3 py-1" disabled={eras.length === 0}>
            Create Event
          </button>
        </form>
      </div>

      <h3 className="text-lg font-semibold">Existing Events</h3>

      {sortedEvents.length === 0 ? (
        <p>No events yet.</p>
      ) : (
        <ul className="space-y-3">
          {sortedEvents.map((event) => (
            <li key={event.id} className="border p-3">
              <p>
                <strong>Title:</strong> {event.title}
              </p>
              <p>
                <strong>Description:</strong> {event.description || "None"}
              </p>
              <p>
                <strong>Era ID:</strong> {event.eraId}
              </p>
              <p>
                <strong>Date:</strong> {event.year} / {event.month} / {event.day}
              </p>
              <p>
                <strong>Kingdoms Involved:</strong> {event.kingdomsInvolved.join(", ") || "None"}
              </p>
              <p>
                <strong>ID:</strong> {event.id}
              </p>
              <button
                type="button"
                className="mt-2 border px-3 py-1"
                onClick={() => actions.deleteEvent(event.id)}
              >
                Delete
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

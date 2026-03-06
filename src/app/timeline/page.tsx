"use client";

import { sortTimelineEventsByDate } from "@/lib/date";
import { makeId } from "@/lib/id";
import { useAppState } from "@/state/AppStateProvider";

export default function TimelinePage() {
  const { state, actions } = useAppState();

  const monthLengths = state.worldSettings.calendar.months.map((month) => month.days);
  const sortedEvents = sortTimelineEventsByDate(state.events, state.worldSettings.eras, monthLengths);

  const addDummyEvent = () => {
    const fallbackEraId = state.worldSettings.eras[0]?.id ?? "era-1";

    actions.addEvent({
      id: makeId(),
      title: `Event ${state.events.length + 1}`,
      description: "A sample event used to validate timeline CRUD and sorting.",
      eraId: fallbackEraId,
      year: 1,
      month: 0,
      day: 1,
      kingdomsInvolved: [],
      createdAt: Date.now(),
    });
  };

  return (
    <section className="space-y-4">
      <h2 className="text-2xl font-semibold">Timeline</h2>

      <button type="button" className="border px-3 py-1" onClick={addDummyEvent}>
        Add Dummy Event
      </button>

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
                <strong>Description:</strong> {event.description}
              </p>
              <p>
                <strong>Era ID:</strong> {event.eraId}
              </p>
              <p>
                <strong>Date:</strong> {event.year} / {event.month} / {event.day}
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

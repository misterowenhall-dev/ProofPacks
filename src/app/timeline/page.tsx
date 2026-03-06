"use client";

import { useMemo, useState, type FormEvent } from "react";
import { sortTimelineEventsByDate } from "@/lib/date";
import { makeId } from "@/lib/id";
import { PageShell } from "@/components/page-shell";
import type { TimelineEvent } from "@/lib/types";
import { useAppState } from "@/state/AppStateProvider";

type TimelineFormValues = {
  title: string;
  description: string;
  eraId: string;
  year: string;
  month: string;
  day: string;
  kingdomsInvolved: string[];
};

type TimelineFormErrors = Partial<Record<keyof TimelineFormValues, string>>;

const INITIAL_FORM: TimelineFormValues = {
  title: "",
  description: "",
  eraId: "",
  year: "0",
  month: "0",
  day: "1",
  kingdomsInvolved: [],
};

function toFormValues(event: TimelineEvent): TimelineFormValues {
  return {
    title: event.title,
    description: event.description,
    eraId: event.eraId,
    year: String(event.year),
    month: String(event.month),
    day: String(event.day),
    kingdomsInvolved: event.kingdomsInvolved,
  };
}

function validateTimelineForm(
  form: TimelineFormValues,
  eraIds: string[],
  monthLengths: number[],
): {
  errors: TimelineFormErrors;
  parsed: {
    title: string;
    description: string;
    eraId: string;
    year: number;
    month: number;
    day: number;
    kingdomsInvolved: string[];
  } | null;
} {
  const errors: TimelineFormErrors = {};
  const title = form.title.trim();
  const eraId = form.eraId;
  const year = Number.parseInt(form.year, 10);
  const month = Number.parseInt(form.month, 10);
  const day = Number.parseInt(form.day, 10);

  if (title.length === 0) {
    errors.title = "Title is required.";
  }

  if (eraIds.length > 0) {
    if (!eraIds.includes(eraId)) {
      errors.eraId = "A valid era is required.";
    }
  } else {
    errors.eraId = "Create an era in Settings before adding events.";
  }

  if (!Number.isFinite(year)) {
    errors.year = "Year must be a valid number.";
  }

  if (!Number.isFinite(month)) {
    errors.month = "Month must be a valid number.";
  } else if (month < 0 || month >= monthLengths.length) {
    errors.month = `Month must be between 0 and ${Math.max(monthLengths.length - 1, 0)}.`;
  }

  if (!Number.isFinite(day)) {
    errors.day = "Day must be a valid number.";
  } else if (day < 1) {
    errors.day = "Day must be at least 1.";
  } else if (Number.isFinite(month) && month >= 0 && month < monthLengths.length) {
    const maxDay = monthLengths[month];
    if (day > maxDay) {
      errors.day = `Day cannot exceed ${maxDay} for month ${month}.`;
    }
  }

  if (Object.keys(errors).length > 0) {
    return { errors, parsed: null };
  }

  return {
    errors: {},
    parsed: {
      title,
      description: form.description.trim(),
      eraId,
      year,
      month,
      day,
      kingdomsInvolved: form.kingdomsInvolved,
    },
  };
}

function toggleKingdomSelection(selected: string[], kingdomId: string): string[] {
  return selected.includes(kingdomId)
    ? selected.filter((id) => id !== kingdomId)
    : [...selected, kingdomId];
}

export default function TimelinePage() {
  const { state, actions } = useAppState();

  const eras = state.worldSettings.eras;
  const eraIds = eras.map((era) => era.id);
  const monthLengths = state.worldSettings.calendar.months.map((month) => month.days);
  const sortedEvents = sortTimelineEventsByDate(state.events, eras, monthLengths);

  const kingdoms = state.kingdoms;
  const kingdomNameById = useMemo(
    () => new Map(kingdoms.map((kingdom) => [kingdom.id, kingdom.name])),
    [kingdoms],
  );

  const [form, setForm] = useState<TimelineFormValues>(() => ({
    ...INITIAL_FORM,
    eraId: eras[0]?.id ?? "",
  }));
  const [errors, setErrors] = useState<TimelineFormErrors>({});

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<TimelineFormValues>(INITIAL_FORM);
  const [editErrors, setEditErrors] = useState<TimelineFormErrors>({});
  const [search, setSearch] = useState("");
  const [selectedEraFilter, setSelectedEraFilter] = useState("all");
  const [selectedKingdomFilter, setSelectedKingdomFilter] = useState("all");

  const handleCreate = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const result = validateTimelineForm(form, eraIds, monthLengths);
    if (!result.parsed) {
      setErrors(result.errors);
      return;
    }

    actions.addEvent({
      id: makeId(),
      title: result.parsed.title,
      description: result.parsed.description,
      eraId: result.parsed.eraId,
      year: result.parsed.year,
      month: result.parsed.month,
      day: result.parsed.day,
      kingdomsInvolved: result.parsed.kingdomsInvolved,
      createdAt: Date.now(),
    });

    setErrors({});
    setForm({
      ...INITIAL_FORM,
      eraId: eras[0]?.id ?? "",
    });
  };

  const beginEdit = (eventItem: TimelineEvent) => {
    setEditingId(eventItem.id);
    setEditForm(toFormValues(eventItem));
    setEditErrors({});
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditForm(INITIAL_FORM);
    setEditErrors({});
  };

  const saveEdit = (id: string) => {
    const result = validateTimelineForm(editForm, eraIds, monthLengths);
    if (!result.parsed) {
      setEditErrors(result.errors);
      return;
    }

    actions.updateEvent(id, {
      title: result.parsed.title,
      description: result.parsed.description,
      eraId: result.parsed.eraId,
      year: result.parsed.year,
      month: result.parsed.month,
      day: result.parsed.day,
      kingdomsInvolved: result.parsed.kingdomsInvolved,
    });

    cancelEdit();
  };

  const handleDelete = (id: string) => {
    const confirmed = window.confirm("Delete this event?");
    if (!confirmed) {
      return;
    }

    actions.deleteEvent(id);
    if (editingId === id) {
      cancelEdit();
    }
  };

  const normalizedSearch = search.trim().toLowerCase();
  const filteredEvents = sortedEvents.filter((eventItem) => {
    if (normalizedSearch.length > 0) {
      const haystack = `${eventItem.title} ${eventItem.description}`.toLowerCase();
      if (!haystack.includes(normalizedSearch)) {
        return false;
      }
    }

    if (selectedEraFilter !== "all" && eventItem.eraId !== selectedEraFilter) {
      return false;
    }

    if (
      selectedKingdomFilter !== "all" &&
      !eventItem.kingdomsInvolved.includes(selectedKingdomFilter)
    ) {
      return false;
    }

    return true;
  });

  return (
    <PageShell
      title="Timeline"
      intro="Capture historical events, assign eras, and link kingdoms involved."
    >

      <div className="panel space-y-2">
        <h3 className="text-lg font-semibold">Create Timeline Event</h3>
        <p className="muted">Record major events and link them to eras and kingdoms.</p>
        <form className="mt-2 space-y-2" onSubmit={handleCreate}>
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

          <div>
            <p>Kingdoms Involved</p>
            {kingdoms.length === 0 ? (
              <p className="text-sm">No kingdoms available to link yet.</p>
            ) : (
              <ul className="space-y-1">
                {kingdoms.map((kingdom) => (
                  <li key={`create-link-${kingdom.id}`}>
                    <label>
                      <input
                        type="checkbox"
                        checked={form.kingdomsInvolved.includes(kingdom.id)}
                        onChange={() =>
                          setForm((prev) => ({
                            ...prev,
                            kingdomsInvolved: toggleKingdomSelection(prev.kingdomsInvolved, kingdom.id),
                          }))
                        }
                      />
                      <span className="ml-2">{kingdom.name}</span>
                    </label>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <button type="submit" className="border px-3 py-1" disabled={eras.length === 0}>
            Create Event
          </button>
        </form>
      </div>

      <h3 className="text-lg font-semibold">Existing Events</h3>
      <div className="panel space-y-2">
        <h4 className="font-semibold">Filters</h4>
        <label className="block">
          <span className="mr-2">Search</span>
          <input
            className="border px-2 py-1"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Filter by title or description"
          />
        </label>

        <label className="block">
          <span className="mr-2">Filter by Era</span>
          <select
            className="border px-2 py-1"
            value={selectedEraFilter}
            onChange={(event) => setSelectedEraFilter(event.target.value)}
          >
            <option value="all">All</option>
            {eras.map((era) => (
              <option key={`era-filter-${era.id}`} value={era.id}>
                {era.name}
              </option>
            ))}
          </select>
        </label>

        <label className="block">
          <span className="mr-2">Filter by Linked Kingdom</span>
          <select
            className="border px-2 py-1"
            value={selectedKingdomFilter}
            onChange={(event) => setSelectedKingdomFilter(event.target.value)}
          >
            <option value="all">All</option>
            {kingdoms.map((kingdom) => (
              <option key={`kingdom-filter-${kingdom.id}`} value={kingdom.id}>
                {kingdom.name}
              </option>
            ))}
          </select>
        </label>
      </div>
      <p className="text-sm">
        Showing {filteredEvents.length} of {sortedEvents.length} events
      </p>

      {sortedEvents.length === 0 ? (
        <p className="empty-state">No events yet. Create your first event using the form above.</p>
      ) : filteredEvents.length === 0 ? (
        <p className="empty-state">No events match your filters.</p>
      ) : (
        <ul className="space-y-3">
          {filteredEvents.map((eventItem) => {
            const isEditing = editingId === eventItem.id;

            return (
              <li key={eventItem.id} className="border p-3">
                {isEditing ? (
                  <div className="space-y-2">
                    <h4 className="font-semibold">Editing: {eventItem.title}</h4>

                    <label className="block">
                      <span className="mr-2">Title</span>
                      <input
                        className="border px-2 py-1"
                        value={editForm.title}
                        onChange={(event) =>
                          setEditForm((prev) => ({ ...prev, title: event.target.value }))
                        }
                      />
                    </label>
                    {editErrors.title ? <p className="text-red-700">{editErrors.title}</p> : null}

                    <label className="block">
                      <span className="mr-2">Description</span>
                      <textarea
                        className="border px-2 py-1 align-top"
                        value={editForm.description}
                        onChange={(event) =>
                          setEditForm((prev) => ({ ...prev, description: event.target.value }))
                        }
                      />
                    </label>

                    <label className="block">
                      <span className="mr-2">Era</span>
                      <select
                        className="border px-2 py-1"
                        value={editForm.eraId}
                        onChange={(event) =>
                          setEditForm((prev) => ({ ...prev, eraId: event.target.value }))
                        }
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
                    {editErrors.eraId ? <p className="text-red-700">{editErrors.eraId}</p> : null}

                    <label className="block">
                      <span className="mr-2">Year</span>
                      <input
                        className="border px-2 py-1"
                        type="number"
                        value={editForm.year}
                        onChange={(event) =>
                          setEditForm((prev) => ({ ...prev, year: event.target.value }))
                        }
                      />
                    </label>
                    {editErrors.year ? <p className="text-red-700">{editErrors.year}</p> : null}

                    <label className="block">
                      <span className="mr-2">Month (index)</span>
                      <input
                        className="border px-2 py-1"
                        type="number"
                        value={editForm.month}
                        onChange={(event) =>
                          setEditForm((prev) => ({ ...prev, month: event.target.value }))
                        }
                      />
                    </label>
                    {editErrors.month ? <p className="text-red-700">{editErrors.month}</p> : null}

                    <label className="block">
                      <span className="mr-2">Day</span>
                      <input
                        className="border px-2 py-1"
                        type="number"
                        min={1}
                        value={editForm.day}
                        onChange={(event) =>
                          setEditForm((prev) => ({ ...prev, day: event.target.value }))
                        }
                      />
                    </label>
                    {editErrors.day ? <p className="text-red-700">{editErrors.day}</p> : null}

                    <div>
                      <p>Kingdoms Involved</p>
                      {kingdoms.length === 0 ? (
                        <p className="text-sm">No kingdoms available to link yet.</p>
                      ) : (
                        <ul className="space-y-1">
                          {kingdoms.map((kingdom) => (
                            <li key={`edit-link-${kingdom.id}`}>
                              <label>
                                <input
                                  type="checkbox"
                                  checked={editForm.kingdomsInvolved.includes(kingdom.id)}
                                  onChange={() =>
                                    setEditForm((prev) => ({
                                      ...prev,
                                      kingdomsInvolved: toggleKingdomSelection(
                                        prev.kingdomsInvolved,
                                        kingdom.id,
                                      ),
                                    }))
                                  }
                                />
                                <span className="ml-2">{kingdom.name}</span>
                              </label>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>

                    <div className="space-x-2">
                      <button
                        type="button"
                        className="border px-3 py-1"
                        onClick={() => saveEdit(eventItem.id)}
                        disabled={eras.length === 0}
                      >
                        Save
                      </button>
                      <button type="button" className="border px-3 py-1" onClick={cancelEdit}>
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <p>
                      <strong>Title:</strong> {eventItem.title}
                    </p>
                    <p>
                      <strong>Description:</strong> {eventItem.description || "None"}
                    </p>
                    <p>
                      <strong>Era ID:</strong> {eventItem.eraId}
                    </p>
                    <p>
                      <strong>Date:</strong> {eventItem.year} / {eventItem.month} / {eventItem.day}
                    </p>
                    <p>
                      <strong>Kingdoms Involved:</strong>{" "}
                      {eventItem.kingdomsInvolved
                        .map((kingdomId) => kingdomNameById.get(kingdomId) ?? `Unknown Kingdom (${kingdomId})`)
                        .join(", ") || "None"}
                    </p>
                    <p>
                      <strong>ID:</strong> {eventItem.id}
                    </p>
                    <div className="mt-2 space-x-2">
                      <button
                        type="button"
                        className="border px-3 py-1"
                        onClick={() => beginEdit(eventItem)}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        className="border px-3 py-1"
                        onClick={() => handleDelete(eventItem.id)}
                      >
                        Delete
                      </button>
                    </div>
                  </>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </PageShell>
  );
}

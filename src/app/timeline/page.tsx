"use client";

import { useMemo, useState, type FormEvent, type ReactNode } from "react";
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

type SectionProps = {
  title: string;
  description?: string;
  children: ReactNode;
};

function SectionCard({ title, description, children }: SectionProps) {
  return (
    <div className="panel space-y-4">
      <div className="space-y-1">
        <h3 className="text-xl font-semibold">{title}</h3>
        {description ? <p className="muted text-sm">{description}</p> : null}
      </div>
      {children}
    </div>
  );
}

type FieldProps = {
  label: string;
  error?: string;
  children: ReactNode;
};

function Field({ label, error, children }: FieldProps) {
  return (
    <label className="block space-y-1">
      <span className="text-sm font-semibold">{label}</span>
      {children}
      {error ? <p className="status-error text-sm">{error}</p> : null}
    </label>
  );
}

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
      <SectionCard
        title="Event Creation"
        description="Record a historical event and connect it to eras and kingdoms."
      >
        <form className="grid gap-3 md:grid-cols-2" onSubmit={handleCreate}>
          <Field label="Title" error={errors.title}>
            <input
              className="border px-2 py-1"
              value={form.title}
              onChange={(event) => setForm((prev) => ({ ...prev, title: event.target.value }))}
            />
          </Field>

          <Field label="Era" error={errors.eraId}>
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
          </Field>

          <div className="md:col-span-2">
            <Field label="Description">
              <textarea
                className="border px-2 py-1 align-top"
                value={form.description}
                onChange={(event) =>
                  setForm((prev) => ({ ...prev, description: event.target.value }))
                }
              />
            </Field>
          </div>

          <Field label="Year" error={errors.year}>
            <input
              className="border px-2 py-1"
              type="number"
              value={form.year}
              onChange={(event) => setForm((prev) => ({ ...prev, year: event.target.value }))}
            />
          </Field>

          <Field label="Month (index)" error={errors.month}>
            <input
              className="border px-2 py-1"
              type="number"
              value={form.month}
              onChange={(event) => setForm((prev) => ({ ...prev, month: event.target.value }))}
            />
          </Field>

          <Field label="Day" error={errors.day}>
            <input
              className="border px-2 py-1"
              type="number"
              min={1}
              value={form.day}
              onChange={(event) => setForm((prev) => ({ ...prev, day: event.target.value }))}
            />
          </Field>

          <div className="md:col-span-2 space-y-2">
            <p className="text-sm font-semibold">Kingdoms Involved</p>
            {kingdoms.length === 0 ? (
              <p className="empty-state">No kingdoms available to link yet.</p>
            ) : (
              <ul className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
                {kingdoms.map((kingdom) => (
                  <li key={`create-link-${kingdom.id}`} className="panel">
                    <label className="inline-flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={form.kingdomsInvolved.includes(kingdom.id)}
                        onChange={() =>
                          setForm((prev) => ({
                            ...prev,
                            kingdomsInvolved: toggleKingdomSelection(
                              prev.kingdomsInvolved,
                              kingdom.id,
                            ),
                          }))
                        }
                      />
                      <span>{kingdom.name}</span>
                    </label>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="md:col-span-2">
            <button
              type="submit"
              className="w-full border px-4 py-2 sm:w-auto"
              disabled={eras.length === 0}
            >
              Create Event
            </button>
          </div>
        </form>
      </SectionCard>

      <SectionCard title="Search & Filters" description="Narrow events by text, era, or linked kingdom.">
        <div className="grid gap-3 lg:grid-cols-3">
          <Field label="Search">
            <input
              className="border px-2 py-1"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Filter by title or description"
            />
          </Field>

          <Field label="Filter by Era">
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
          </Field>

          <Field label="Filter by Linked Kingdom">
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
          </Field>
        </div>

        <p className="muted text-sm">Showing {filteredEvents.length} of {sortedEvents.length} events</p>
      </SectionCard>

      <SectionCard title="Timeline Results" description="Events stay sorted by your fantasy date rules.">
        {sortedEvents.length === 0 ? (
          <p className="empty-state">No events yet. Create your first event using the form above.</p>
        ) : filteredEvents.length === 0 ? (
          <p className="empty-state">No events match your filters.</p>
        ) : (
          <ul className="space-y-3">
            {filteredEvents.map((eventItem) => {
              const isEditing = editingId === eventItem.id;

              return (
                <li key={eventItem.id} className="panel space-y-3">
                  {isEditing ? (
                    <div className="panel-strong space-y-3 p-3">
                      <h4 className="font-semibold">Editing: {eventItem.title}</h4>

                      <Field label="Title" error={editErrors.title}>
                        <input
                          className="border px-2 py-1"
                          value={editForm.title}
                          onChange={(event) =>
                            setEditForm((prev) => ({ ...prev, title: event.target.value }))
                          }
                        />
                      </Field>

                      <Field label="Description">
                        <textarea
                          className="border px-2 py-1 align-top"
                          value={editForm.description}
                          onChange={(event) =>
                            setEditForm((prev) => ({ ...prev, description: event.target.value }))
                          }
                        />
                      </Field>

                      <div className="grid gap-3 md:grid-cols-2">
                        <Field label="Era" error={editErrors.eraId}>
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
                        </Field>

                        <Field label="Year" error={editErrors.year}>
                          <input
                            className="border px-2 py-1"
                            type="number"
                            value={editForm.year}
                            onChange={(event) =>
                              setEditForm((prev) => ({ ...prev, year: event.target.value }))
                            }
                          />
                        </Field>

                        <Field label="Month (index)" error={editErrors.month}>
                          <input
                            className="border px-2 py-1"
                            type="number"
                            value={editForm.month}
                            onChange={(event) =>
                              setEditForm((prev) => ({ ...prev, month: event.target.value }))
                            }
                          />
                        </Field>

                        <Field label="Day" error={editErrors.day}>
                          <input
                            className="border px-2 py-1"
                            type="number"
                            min={1}
                            value={editForm.day}
                            onChange={(event) =>
                              setEditForm((prev) => ({ ...prev, day: event.target.value }))
                            }
                          />
                        </Field>
                      </div>

                      <div className="space-y-2">
                        <p className="text-sm font-semibold">Kingdoms Involved</p>
                        {kingdoms.length === 0 ? (
                          <p className="empty-state">No kingdoms available to link yet.</p>
                        ) : (
                          <ul className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
                            {kingdoms.map((kingdom) => (
                              <li key={`edit-link-${kingdom.id}`} className="panel">
                                <label className="inline-flex items-center gap-2">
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
                                  <span>{kingdom.name}</span>
                                </label>
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>

                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          className="w-full border px-4 py-2 sm:w-auto"
                          onClick={() => saveEdit(eventItem.id)}
                          disabled={eras.length === 0}
                        >
                          Save
                        </button>
                        <button
                          type="button"
                          className="w-full border px-4 py-2 sm:w-auto"
                          onClick={cancelEdit}
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <div className="space-y-1">
                        <h4 className="text-xl font-semibold">{eventItem.title}</h4>
                        <p className="muted">{eventItem.description || "No description provided."}</p>
                      </div>

                      <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-4">
                        <p>
                          <strong>Era:</strong> {eventItem.eraId}
                        </p>
                        <p>
                          <strong>Year:</strong> {eventItem.year}
                        </p>
                        <p>
                          <strong>Month:</strong> {eventItem.month}
                        </p>
                        <p>
                          <strong>Day:</strong> {eventItem.day}
                        </p>
                      </div>

                      <div className="space-y-1">
                        <strong>Linked Kingdoms:</strong>
                        {eventItem.kingdomsInvolved.length === 0 ? (
                          <p>None</p>
                        ) : (
                          <div className="flex flex-wrap gap-2">
                            {eventItem.kingdomsInvolved.map((kingdomId) => (
                              <span key={`${eventItem.id}-kingdom-${kingdomId}`} className="rounded-full border px-2 py-0.5 text-sm">
                                {kingdomNameById.get(kingdomId) ?? `Unknown Kingdom (${kingdomId})`}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>

                      <p className="muted text-sm">ID: {eventItem.id}</p>

                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          className="w-full border px-3 py-2 sm:w-auto"
                          onClick={() => beginEdit(eventItem)}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          className="w-full border px-3 py-2 sm:w-auto"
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
      </SectionCard>
    </PageShell>
  );
}

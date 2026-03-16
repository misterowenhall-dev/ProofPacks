"use client";

import Link from "next/link";
import { useState, type FormEvent, type ReactNode } from "react";
import { makeId } from "@/lib/id";
import { PageShell } from "@/components/page-shell";
import type { Kingdom, KingdomRelationship, KingdomRelationshipType } from "@/lib/types";
import { useAppState } from "@/state/AppStateProvider";

type FormValues = {
  name: string;
  capital: string;
  governmentType: string;
  population: string;
  traits: string;
  description: string;
};

type FormErrors = Partial<Record<keyof FormValues, string>>;

type RelationshipFormValues = {
  kingdomAId: string;
  kingdomBId: string;
  type: KingdomRelationshipType;
  description: string;
};

type RelationshipFormErrors = Partial<Record<keyof RelationshipFormValues, string>>;

const INITIAL_FORM: FormValues = {
  name: "",
  capital: "",
  governmentType: "",
  population: "0",
  traits: "",
  description: "",
};

const RELATIONSHIP_TYPES: KingdomRelationshipType[] = [
  "ally",
  "enemy",
  "neutral",
  "trade",
  "vassal",
];

const INITIAL_RELATIONSHIP_FORM: RelationshipFormValues = {
  kingdomAId: "",
  kingdomBId: "",
  type: "neutral",
  description: "",
};

type SectionProps = {
  title: string;
  description?: string;
  children: ReactNode;
};

function SectionCard({ title, description, children }: SectionProps) {
  return (
    <div className="section-card space-y-4">
      <div className="space-y-1 border-b border-[color:var(--line)] pb-2">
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
    <label className="block space-y-1.5">
      <span className="text-sm font-semibold">{label}</span>
      {children}
      <p className="field-error status-error">{error ?? ""}</p>
    </label>
  );
}

function toFormValues(kingdom: Kingdom): FormValues {
  return {
    name: kingdom.name,
    capital: kingdom.capital,
    governmentType: kingdom.governmentType,
    population: String(kingdom.population),
    traits: kingdom.traits.join(", "),
    description: kingdom.description,
  };
}

function validateKingdomForm(form: FormValues): {
  errors: FormErrors;
  parsed: {
    name: string;
    capital: string;
    governmentType: string;
    population: number;
    traits: string[];
    description: string;
  } | null;
} {
  const errors: FormErrors = {};

  const name = form.name.trim();
  const capital = form.capital.trim();
  const governmentType = form.governmentType.trim();
  const population = Number.parseInt(form.population, 10);

  if (name.length === 0) {
    errors.name = "Name is required.";
  }
  if (capital.length === 0) {
    errors.capital = "Capital is required.";
  }
  if (governmentType.length === 0) {
    errors.governmentType = "Government type is required.";
  }
  if (!Number.isFinite(population) || population < 0) {
    errors.population = "Population must be 0 or greater.";
  }

  if (Object.keys(errors).length > 0) {
    return { errors, parsed: null };
  }

  const traits = form.traits
    .split(",")
    .map((trait) => trait.trim())
    .filter((trait) => trait.length > 0);

  return {
    errors: {},
    parsed: {
      name,
      capital,
      governmentType,
      population,
      traits,
      description: form.description.trim(),
    },
  };
}

function toRelationshipFormValues(relationship: KingdomRelationship): RelationshipFormValues {
  return {
    kingdomAId: relationship.kingdomAId,
    kingdomBId: relationship.kingdomBId,
    type: relationship.type,
    description: relationship.description ?? "",
  };
}

function validateRelationshipForm(form: RelationshipFormValues): {
  errors: RelationshipFormErrors;
  parsed: RelationshipFormValues | null;
} {
  const errors: RelationshipFormErrors = {};

  if (form.kingdomAId.trim().length === 0) {
    errors.kingdomAId = "Kingdom A is required.";
  }
  if (form.kingdomBId.trim().length === 0) {
    errors.kingdomBId = "Kingdom B is required.";
  }
  if (form.kingdomAId.trim().length > 0 && form.kingdomAId === form.kingdomBId) {
    errors.kingdomBId = "Kingdom A and Kingdom B must be different.";
  }
  if (!RELATIONSHIP_TYPES.includes(form.type)) {
    errors.type = "Relationship type is required.";
  }

  if (Object.keys(errors).length > 0) {
    return { errors, parsed: null };
  }

  return {
    errors: {},
    parsed: {
      kingdomAId: form.kingdomAId,
      kingdomBId: form.kingdomBId,
      type: form.type,
      description: form.description.trim(),
    },
  };
}

export default function KingdomsPage() {
  const { state, actions } = useAppState();
  const [search, setSearch] = useState("");
  const [form, setForm] = useState<FormValues>(INITIAL_FORM);
  const [errors, setErrors] = useState<FormErrors>({});

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<FormValues>(INITIAL_FORM);
  const [editErrors, setEditErrors] = useState<FormErrors>({});
  const [relationshipForm, setRelationshipForm] = useState<RelationshipFormValues>(
    INITIAL_RELATIONSHIP_FORM,
  );
  const [relationshipErrors, setRelationshipErrors] = useState<RelationshipFormErrors>({});
  const [editingRelationshipId, setEditingRelationshipId] = useState<string | null>(null);
  const [editRelationshipForm, setEditRelationshipForm] = useState<RelationshipFormValues>(
    INITIAL_RELATIONSHIP_FORM,
  );
  const [editRelationshipErrors, setEditRelationshipErrors] = useState<RelationshipFormErrors>(
    {},
  );
  const [relationshipKingdomFilter, setRelationshipKingdomFilter] = useState("all");
  const [relationshipTypeFilter, setRelationshipTypeFilter] = useState<"all" | KingdomRelationshipType>(
    "all",
  );

  const handleCreate = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const result = validateKingdomForm(form);
    if (!result.parsed) {
      setErrors(result.errors);
      return;
    }

    actions.addKingdom({
      id: makeId(),
      name: result.parsed.name,
      capital: result.parsed.capital,
      governmentType: result.parsed.governmentType,
      population: result.parsed.population,
      traits: result.parsed.traits,
      description: result.parsed.description,
      createdAt: Date.now(),
    });

    setErrors({});
    setForm(INITIAL_FORM);
  };

  const beginEdit = (kingdom: Kingdom) => {
    setEditingId(kingdom.id);
    setEditForm(toFormValues(kingdom));
    setEditErrors({});
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditForm(INITIAL_FORM);
    setEditErrors({});
  };

  const saveEdit = (id: string) => {
    const result = validateKingdomForm(editForm);
    if (!result.parsed) {
      setEditErrors(result.errors);
      return;
    }

    actions.updateKingdom(id, {
      name: result.parsed.name,
      capital: result.parsed.capital,
      governmentType: result.parsed.governmentType,
      population: result.parsed.population,
      traits: result.parsed.traits,
      description: result.parsed.description,
    });

    cancelEdit();
  };

  const handleDelete = (id: string) => {
    const confirmed = window.confirm("Delete this kingdom?");
    if (!confirmed) {
      return;
    }

    actions.deleteKingdom(id);
    if (editingId === id) {
      cancelEdit();
    }
  };

  const normalizedSearch = search.trim().toLowerCase();
  const kingdomNameById = new Map(state.kingdoms.map((kingdom) => [kingdom.id, kingdom.name]));
  const canCreateRelationship = state.kingdoms.length >= 2;
  const filteredKingdoms = state.kingdoms.filter((kingdom) => {
    if (normalizedSearch.length === 0) {
      return true;
    }

    const haystack = [
      kingdom.name,
      kingdom.capital,
      kingdom.governmentType,
      kingdom.traits.join(" "),
    ]
      .join(" ")
      .toLowerCase();

    return haystack.includes(normalizedSearch);
  });

  const handleRelationshipCreate = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!canCreateRelationship) {
      setRelationshipErrors({
        kingdomAId: "You need at least 2 kingdoms before creating relationships.",
      });
      return;
    }

    const result = validateRelationshipForm(relationshipForm);
    if (!result.parsed) {
      setRelationshipErrors(result.errors);
      return;
    }

    actions.addRelationship({
      id: makeId(),
      kingdomAId: result.parsed.kingdomAId,
      kingdomBId: result.parsed.kingdomBId,
      type: result.parsed.type,
      description: result.parsed.description || undefined,
      createdAt: Date.now(),
    });

    setRelationshipErrors({});
    setRelationshipForm(INITIAL_RELATIONSHIP_FORM);
  };

  const beginRelationshipEdit = (relationship: KingdomRelationship) => {
    setEditingRelationshipId(relationship.id);
    setEditRelationshipForm(toRelationshipFormValues(relationship));
    setEditRelationshipErrors({});
  };

  const cancelRelationshipEdit = () => {
    setEditingRelationshipId(null);
    setEditRelationshipForm(INITIAL_RELATIONSHIP_FORM);
    setEditRelationshipErrors({});
  };

  const saveRelationshipEdit = (id: string) => {
    const result = validateRelationshipForm(editRelationshipForm);
    if (!result.parsed) {
      setEditRelationshipErrors(result.errors);
      return;
    }

    actions.updateRelationship(id, {
      kingdomAId: result.parsed.kingdomAId,
      kingdomBId: result.parsed.kingdomBId,
      type: result.parsed.type,
      description: result.parsed.description || undefined,
    });

    cancelRelationshipEdit();
  };

  const handleRelationshipDelete = (id: string) => {
    const confirmed = window.confirm("Delete this relationship?");
    if (!confirmed) {
      return;
    }

    actions.deleteRelationship(id);
    if (editingRelationshipId === id) {
      cancelRelationshipEdit();
    }
  };

  const filteredRelationships = state.relationships.filter((relationship) => {
    if (
      relationshipKingdomFilter !== "all" &&
      relationship.kingdomAId !== relationshipKingdomFilter &&
      relationship.kingdomBId !== relationshipKingdomFilter
    ) {
      return false;
    }
    if (relationshipTypeFilter !== "all" && relationship.type !== relationshipTypeFilter) {
      return false;
    }
    return true;
  });

  return (
    <PageShell
      title="Kingdoms"
      intro="Create, browse, and maintain kingdoms that shape your world."
    >
      <SectionCard
        title="Kingdom Creation"
        description="Add a kingdom to start shaping your political landscape."
      >
        <form className="grid gap-3 md:grid-cols-2" onSubmit={handleCreate}>
          <Field label="Name" error={errors.name}>
            <input
              value={form.name}
              onChange={(event) => setForm((prev) => ({ ...prev, name: event.target.value }))}
            />
          </Field>

          <Field label="Capital" error={errors.capital}>
            <input
              value={form.capital}
              onChange={(event) => setForm((prev) => ({ ...prev, capital: event.target.value }))}
            />
          </Field>

          <Field label="Government Type" error={errors.governmentType}>
            <input
              value={form.governmentType}
              onChange={(event) =>
                setForm((prev) => ({ ...prev, governmentType: event.target.value }))
              }
            />
          </Field>

          <Field label="Population" error={errors.population}>
            <input
              type="number"
              min={0}
              value={form.population}
              onChange={(event) => setForm((prev) => ({ ...prev, population: event.target.value }))}
            />
          </Field>

          <Field label="Traits (comma-separated)">
            <input
              value={form.traits}
              onChange={(event) => setForm((prev) => ({ ...prev, traits: event.target.value }))}
            />
          </Field>

          <div className="md:col-span-2">
            <Field label="Description">
              <textarea
                className="align-top"
                value={form.description}
                onChange={(event) => setForm((prev) => ({ ...prev, description: event.target.value }))}
              />
            </Field>
          </div>

          <div className="md:col-span-2">
            <button type="submit" className="btn w-full sm:w-auto">
              Create Kingdom
            </button>
          </div>
        </form>
      </SectionCard>

      <SectionCard title="Search & Filter" description="Find kingdoms by key details quickly.">
        <Field label="Search Kingdoms">
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Filter by name, capital, government, traits"
          />
        </Field>
        <p className="text-sm muted">Showing {filteredKingdoms.length} of {state.kingdoms.length} kingdoms</p>
      </SectionCard>

      <SectionCard title="Kingdom Results" description="Browse, edit, or open kingdom details.">
        {state.kingdoms.length === 0 ? (
          <p className="empty-state">
            No kingdoms yet. Create your first kingdom in the section above to get started.
          </p>
        ) : filteredKingdoms.length === 0 ? (
          <p className="empty-state">No kingdoms match your filter. Try a broader search term.</p>
        ) : (
          <ul className="grid gap-3 xl:grid-cols-2">
            {filteredKingdoms.map((kingdom) => {
              const isEditing = editingId === kingdom.id;

              return (
                <li key={kingdom.id} className="panel space-y-3">
                  {isEditing ? (
                    <div className="space-y-3">
                      <h4 className="text-lg font-semibold">Editing: {kingdom.name}</h4>

                      <Field label="Name" error={editErrors.name}>
                        <input
                          value={editForm.name}
                          onChange={(event) =>
                            setEditForm((prev) => ({ ...prev, name: event.target.value }))
                          }
                        />
                      </Field>

                      <Field label="Capital" error={editErrors.capital}>
                        <input
                          value={editForm.capital}
                          onChange={(event) =>
                            setEditForm((prev) => ({ ...prev, capital: event.target.value }))
                          }
                        />
                      </Field>

                      <Field label="Government Type" error={editErrors.governmentType}>
                        <input
                          value={editForm.governmentType}
                          onChange={(event) =>
                            setEditForm((prev) => ({ ...prev, governmentType: event.target.value }))
                          }
                        />
                      </Field>

                      <Field label="Population" error={editErrors.population}>
                        <input
                          type="number"
                          min={0}
                          value={editForm.population}
                          onChange={(event) =>
                            setEditForm((prev) => ({ ...prev, population: event.target.value }))
                          }
                        />
                      </Field>

                      <Field label="Traits (comma-separated)">
                        <input
                          value={editForm.traits}
                          onChange={(event) =>
                            setEditForm((prev) => ({ ...prev, traits: event.target.value }))
                          }
                        />
                      </Field>

                      <Field label="Description">
                        <textarea
                          className="align-top"
                          value={editForm.description}
                          onChange={(event) =>
                            setEditForm((prev) => ({ ...prev, description: event.target.value }))
                          }
                        />
                      </Field>

                      <div className="flex flex-wrap gap-2">
                        <button type="button" className="btn w-full sm:w-auto" onClick={() => saveEdit(kingdom.id)}>
                          Save
                        </button>
                        <button type="button" className="btn btn-secondary w-full sm:w-auto" onClick={cancelEdit}>
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <div className="space-y-1">
                        <h4 className="text-lg font-semibold">{kingdom.name}</h4>
                        <p className="muted text-sm">{kingdom.description || "No description provided."}</p>
                      </div>
                      <div className="grid gap-2 sm:grid-cols-2">
                        <p>
                          <strong>Capital:</strong> {kingdom.capital}
                        </p>
                        <p>
                          <strong>Government:</strong> {kingdom.governmentType}
                        </p>
                        <p>
                          <strong>Population:</strong> {kingdom.population}
                        </p>
                        <p className="muted text-sm">
                          <strong>ID:</strong> {kingdom.id}
                        </p>
                      </div>
                      <div className="space-y-1">
                        <strong>Traits:</strong>
                        {kingdom.traits.length === 0 ? (
                          <p>None</p>
                        ) : (
                          <div className="flex flex-wrap gap-2">
                            {kingdom.traits.map((trait, index) => (
                              <span
                                key={`${kingdom.id}-trait-${index}`}
                                className="rounded-full border px-2 py-0.5 text-sm"
                              >
                                {trait}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                      <div className="mt-3 flex flex-wrap gap-2">
                        <Link
                          href={`/kingdoms/${kingdom.id}`}
                          className="btn btn-secondary inline-block w-full text-center no-underline sm:w-auto"
                        >
                          View
                        </Link>
                        <button
                          type="button"
                          className="btn btn-secondary w-full sm:w-auto"
                          onClick={() => beginEdit(kingdom)}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          className="btn btn-danger w-full sm:w-auto"
                          onClick={() => handleDelete(kingdom.id)}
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

      <SectionCard
        title="Diplomacy"
        description="Manage kingdom relationships in one place."
      >
        <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
          <div className="panel space-y-3">
            <div className="space-y-1">
              <h4 className="text-lg font-semibold">Create Relationship</h4>
              <p className="muted text-sm">Link two kingdoms with a diplomacy type.</p>
            </div>
            <form className="grid gap-3 md:grid-cols-2" onSubmit={handleRelationshipCreate}>
              <Field label="First Kingdom" error={relationshipErrors.kingdomAId}>
                <select
                  value={relationshipForm.kingdomAId}
                  onChange={(event) =>
                    setRelationshipForm((prev) => ({ ...prev, kingdomAId: event.target.value }))
                  }
                  disabled={!canCreateRelationship}
                >
                  <option value="">Select kingdom</option>
                  {state.kingdoms.map((kingdom) => (
                    <option key={`relationship-a-${kingdom.id}`} value={kingdom.id}>
                      {kingdom.name}
                    </option>
                  ))}
                </select>
              </Field>

              <Field label="Relationship Type" error={relationshipErrors.type}>
                <select
                  value={relationshipForm.type}
                  onChange={(event) =>
                    setRelationshipForm((prev) => ({
                      ...prev,
                      type: event.target.value as KingdomRelationshipType,
                    }))
                  }
                  disabled={!canCreateRelationship}
                >
                  {RELATIONSHIP_TYPES.map((type) => (
                    <option key={`relationship-type-${type}`} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
              </Field>

              <Field label="Second Kingdom" error={relationshipErrors.kingdomBId}>
                <select
                  value={relationshipForm.kingdomBId}
                  onChange={(event) =>
                    setRelationshipForm((prev) => ({ ...prev, kingdomBId: event.target.value }))
                  }
                  disabled={!canCreateRelationship}
                >
                  <option value="">Select kingdom</option>
                  {state.kingdoms.map((kingdom) => (
                    <option key={`relationship-b-${kingdom.id}`} value={kingdom.id}>
                      {kingdom.name}
                    </option>
                  ))}
                </select>
              </Field>

              <div className="md:col-span-2">
                <Field label="Description (optional)">
                  <textarea
                    className="align-top"
                    value={relationshipForm.description}
                    onChange={(event) =>
                      setRelationshipForm((prev) => ({ ...prev, description: event.target.value }))
                    }
                    disabled={!canCreateRelationship}
                  />
                </Field>
              </div>

              <div className="md:col-span-2 space-y-2">
                {!canCreateRelationship ? (
                  <p className="empty-state">
                    Create at least two kingdoms before adding a relationship.
                  </p>
                ) : null}
                <button type="submit" className="btn w-full sm:w-auto" disabled={!canCreateRelationship}>
                  Create Relationship
                </button>
              </div>
            </form>
          </div>

          <div className="panel space-y-3">
            <div className="space-y-1">
              <h4 className="text-lg font-semibold">Relationship List</h4>
              <p className="muted text-sm">
                Showing {filteredRelationships.length} of {state.relationships.length} relationships
              </p>
            </div>

            <div className="grid gap-3 md:grid-cols-2">
              <Field label="Filter by Kingdom">
                <select
                  value={relationshipKingdomFilter}
                  onChange={(event) => setRelationshipKingdomFilter(event.target.value)}
                >
                  <option value="all">All kingdoms</option>
                  {state.kingdoms.map((kingdom) => (
                    <option key={`relationship-filter-kingdom-${kingdom.id}`} value={kingdom.id}>
                      {kingdom.name}
                    </option>
                  ))}
                </select>
              </Field>

              <Field label="Filter by Type">
                <select
                  value={relationshipTypeFilter}
                  onChange={(event) =>
                    setRelationshipTypeFilter(event.target.value as "all" | KingdomRelationshipType)
                  }
                >
                  <option value="all">All types</option>
                  {RELATIONSHIP_TYPES.map((type) => (
                    <option key={`relationship-filter-type-${type}`} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
              </Field>
            </div>

            {state.relationships.length === 0 ? (
              <p className="empty-state">
                No relationships yet. Create your first relationship using the form on the left.
              </p>
            ) : filteredRelationships.length === 0 ? (
              <p className="empty-state">No relationships match the current filters.</p>
            ) : (
              <ul className="space-y-3">
                {filteredRelationships.map((relationship) => {
                const isEditingRelationship = editingRelationshipId === relationship.id;
                const kingdomAName =
                  kingdomNameById.get(relationship.kingdomAId) ??
                  `Unknown Kingdom (${relationship.kingdomAId})`;
                const kingdomBName =
                  kingdomNameById.get(relationship.kingdomBId) ??
                  `Unknown Kingdom (${relationship.kingdomBId})`;

                return (
                  <li key={relationship.id} className="panel space-y-3">
                    {isEditingRelationship ? (
                      <div className="panel-strong space-y-3 p-3">
                        <h4 className="text-lg font-semibold">Editing Relationship</h4>
                        <div className="grid gap-3 md:grid-cols-2">
                          <Field label="First Kingdom" error={editRelationshipErrors.kingdomAId}>
                            <select
                              value={editRelationshipForm.kingdomAId}
                              onChange={(event) =>
                                setEditRelationshipForm((prev) => ({
                                  ...prev,
                                  kingdomAId: event.target.value,
                                }))
                              }
                            >
                              <option value="">Select kingdom</option>
                              {state.kingdoms.map((kingdom) => (
                                <option key={`edit-relationship-a-${kingdom.id}`} value={kingdom.id}>
                                  {kingdom.name}
                                </option>
                              ))}
                            </select>
                          </Field>

                          <Field label="Second Kingdom" error={editRelationshipErrors.kingdomBId}>
                            <select
                              value={editRelationshipForm.kingdomBId}
                              onChange={(event) =>
                                setEditRelationshipForm((prev) => ({
                                  ...prev,
                                  kingdomBId: event.target.value,
                                }))
                              }
                            >
                              <option value="">Select kingdom</option>
                              {state.kingdoms.map((kingdom) => (
                                <option key={`edit-relationship-b-${kingdom.id}`} value={kingdom.id}>
                                  {kingdom.name}
                                </option>
                              ))}
                            </select>
                          </Field>

                          <Field label="Relationship Type" error={editRelationshipErrors.type}>
                            <select
                              value={editRelationshipForm.type}
                              onChange={(event) =>
                                setEditRelationshipForm((prev) => ({
                                  ...prev,
                                  type: event.target.value as KingdomRelationshipType,
                                }))
                              }
                            >
                              {RELATIONSHIP_TYPES.map((type) => (
                                <option key={`edit-relationship-type-${type}`} value={type}>
                                  {type}
                                </option>
                              ))}
                            </select>
                          </Field>
                        </div>

                        <Field label="Description (optional)">
                          <textarea
                            className="align-top"
                            value={editRelationshipForm.description}
                            onChange={(event) =>
                              setEditRelationshipForm((prev) => ({
                                ...prev,
                                description: event.target.value,
                              }))
                            }
                          />
                        </Field>

                        <div className="flex flex-wrap gap-2">
                          <button
                            type="button"
                            className="btn w-full sm:w-auto"
                            onClick={() => saveRelationshipEdit(relationship.id)}
                          >
                            Save
                          </button>
                          <button
                            type="button"
                            className="btn btn-secondary w-full sm:w-auto"
                            onClick={cancelRelationshipEdit}
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      <>
                        <p className="text-lg font-semibold">
                          {kingdomAName}{" "}
                          <span className="muted rounded-full border px-2 py-0.5 text-sm">
                            {relationship.type}
                          </span>{" "}
                          {kingdomBName}
                        </p>
                        {relationship.description ? <p>{relationship.description}</p> : null}
                        <p className="muted text-sm">
                          <strong>ID:</strong> {relationship.id}
                        </p>
                        <div className="flex flex-wrap gap-2">
                          <button
                            type="button"
                            className="btn btn-secondary w-full sm:w-auto"
                            onClick={() => beginRelationshipEdit(relationship)}
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            className="btn btn-danger w-full sm:w-auto"
                            onClick={() => handleRelationshipDelete(relationship.id)}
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
          </div>
        </div>
      </SectionCard>
    </PageShell>
  );
}

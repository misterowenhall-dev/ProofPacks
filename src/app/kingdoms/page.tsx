"use client";

import Link from "next/link";
import { useState, type FormEvent, type ReactNode } from "react";
import { makeId } from "@/lib/id";
import { PageShell } from "@/components/page-shell";
import type { Kingdom } from "@/lib/types";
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

const INITIAL_FORM: FormValues = {
  name: "",
  capital: "",
  governmentType: "",
  population: "0",
  traits: "",
  description: "",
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

export default function KingdomsPage() {
  const { state, actions } = useAppState();
  const [search, setSearch] = useState("");
  const [form, setForm] = useState<FormValues>(INITIAL_FORM);
  const [errors, setErrors] = useState<FormErrors>({});

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<FormValues>(INITIAL_FORM);
  const [editErrors, setEditErrors] = useState<FormErrors>({});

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
              className="border px-2 py-1"
              value={form.name}
              onChange={(event) => setForm((prev) => ({ ...prev, name: event.target.value }))}
            />
          </Field>

          <Field label="Capital" error={errors.capital}>
            <input
              className="border px-2 py-1"
              value={form.capital}
              onChange={(event) => setForm((prev) => ({ ...prev, capital: event.target.value }))}
            />
          </Field>

          <Field label="Government Type" error={errors.governmentType}>
            <input
              className="border px-2 py-1"
              value={form.governmentType}
              onChange={(event) =>
                setForm((prev) => ({ ...prev, governmentType: event.target.value }))
              }
            />
          </Field>

          <Field label="Population" error={errors.population}>
            <input
              className="border px-2 py-1"
              type="number"
              min={0}
              value={form.population}
              onChange={(event) => setForm((prev) => ({ ...prev, population: event.target.value }))}
            />
          </Field>

          <Field label="Traits (comma-separated)">
            <input
              className="border px-2 py-1"
              value={form.traits}
              onChange={(event) => setForm((prev) => ({ ...prev, traits: event.target.value }))}
            />
          </Field>

          <div className="md:col-span-2">
            <Field label="Description">
            <textarea
              className="border px-2 py-1 align-top"
              value={form.description}
              onChange={(event) => setForm((prev) => ({ ...prev, description: event.target.value }))}
            />
            </Field>
          </div>

          <div className="md:col-span-2">
            <button type="submit" className="w-full border px-4 py-2 sm:w-auto">
            Create Kingdom
          </button>
          </div>
        </form>
      </SectionCard>

      <SectionCard title="Search & Filter" description="Find kingdoms by key details quickly.">
        <Field label="Search Kingdoms">
          <input
            className="border px-2 py-1"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Filter by name, capital, government, traits"
          />
        </Field>
        <p className="text-sm muted">
        Showing {filteredKingdoms.length} of {state.kingdoms.length} kingdoms
      </p>
      </SectionCard>

      <SectionCard title="Kingdom Results" description="Browse, edit, or open kingdom details.">
        {state.kingdoms.length === 0 ? (
          <p className="empty-state">No kingdoms yet. Create your first kingdom using the form above.</p>
      ) : filteredKingdoms.length === 0 ? (
        <p className="empty-state">No kingdoms match your filter.</p>
      ) : (
          <ul className="grid gap-3 xl:grid-cols-2">
          {filteredKingdoms.map((kingdom) => {
            const isEditing = editingId === kingdom.id;

            return (
                <li key={kingdom.id} className="panel space-y-3">
                {isEditing ? (
                    <div className="space-y-3">
                    <h4 className="font-semibold">Editing: {kingdom.name}</h4>

                      <Field label="Name" error={editErrors.name}>
                      <input
                        className="border px-2 py-1"
                        value={editForm.name}
                        onChange={(event) =>
                          setEditForm((prev) => ({ ...prev, name: event.target.value }))
                        }
                      />
                      </Field>

                      <Field label="Capital" error={editErrors.capital}>
                      <input
                        className="border px-2 py-1"
                        value={editForm.capital}
                        onChange={(event) =>
                          setEditForm((prev) => ({ ...prev, capital: event.target.value }))
                        }
                      />
                      </Field>

                      <Field label="Government Type" error={editErrors.governmentType}>
                      <input
                        className="border px-2 py-1"
                        value={editForm.governmentType}
                        onChange={(event) =>
                          setEditForm((prev) => ({ ...prev, governmentType: event.target.value }))
                        }
                      />
                      </Field>

                      <Field label="Population" error={editErrors.population}>
                      <input
                        className="border px-2 py-1"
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
                        className="border px-2 py-1"
                        value={editForm.traits}
                        onChange={(event) =>
                          setEditForm((prev) => ({ ...prev, traits: event.target.value }))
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

                      <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                          className="w-full border px-4 py-2 sm:w-auto"
                        onClick={() => saveEdit(kingdom.id)}
                      >
                        Save
                      </button>
                        <button type="button" className="w-full border px-4 py-2 sm:w-auto" onClick={cancelEdit}>
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <p>
                      <strong>Name:</strong> {kingdom.name}
                    </p>
                    <p>
                      <strong>Capital:</strong> {kingdom.capital}
                    </p>
                    <p>
                      <strong>Government:</strong> {kingdom.governmentType}
                    </p>
                    <p>
                      <strong>Population:</strong> {kingdom.population}
                    </p>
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
                    <p>
                      <strong>Description:</strong> {kingdom.description || "None"}
                    </p>
                    <p>
                      <strong>ID:</strong> {kingdom.id}
                    </p>
                      <div className="mt-3 flex flex-wrap gap-2">
                      <Link
                        href={`/kingdoms/${kingdom.id}`}
                        className="inline-block w-full border px-3 py-2 text-center sm:w-auto"
                      >
                        View
                      </Link>
                      <button
                        type="button"
                        className="w-full border px-3 py-2 sm:w-auto"
                        onClick={() => beginEdit(kingdom)}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        className="w-full border px-3 py-2 sm:w-auto"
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
    </PageShell>
  );
}

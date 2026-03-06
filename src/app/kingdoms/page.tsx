"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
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

      <div className="panel space-y-2">
        <h3 className="text-lg font-semibold">Create Kingdom</h3>
        <p className="muted">Add a kingdom to start shaping your political landscape.</p>
        <form className="mt-2 space-y-2" onSubmit={handleCreate}>
          <label className="block">
            <span className="mr-2">Name</span>
            <input
              className="border px-2 py-1"
              value={form.name}
              onChange={(event) => setForm((prev) => ({ ...prev, name: event.target.value }))}
            />
          </label>
          {errors.name ? <p className="text-red-700">{errors.name}</p> : null}

          <label className="block">
            <span className="mr-2">Capital</span>
            <input
              className="border px-2 py-1"
              value={form.capital}
              onChange={(event) => setForm((prev) => ({ ...prev, capital: event.target.value }))}
            />
          </label>
          {errors.capital ? <p className="text-red-700">{errors.capital}</p> : null}

          <label className="block">
            <span className="mr-2">Government Type</span>
            <input
              className="border px-2 py-1"
              value={form.governmentType}
              onChange={(event) =>
                setForm((prev) => ({ ...prev, governmentType: event.target.value }))
              }
            />
          </label>
          {errors.governmentType ? <p className="text-red-700">{errors.governmentType}</p> : null}

          <label className="block">
            <span className="mr-2">Population</span>
            <input
              className="border px-2 py-1"
              type="number"
              min={0}
              value={form.population}
              onChange={(event) => setForm((prev) => ({ ...prev, population: event.target.value }))}
            />
          </label>
          {errors.population ? <p className="text-red-700">{errors.population}</p> : null}

          <label className="block">
            <span className="mr-2">Traits (comma-separated)</span>
            <input
              className="border px-2 py-1"
              value={form.traits}
              onChange={(event) => setForm((prev) => ({ ...prev, traits: event.target.value }))}
            />
          </label>

          <label className="block">
            <span className="mr-2">Description</span>
            <textarea
              className="border px-2 py-1 align-top"
              value={form.description}
              onChange={(event) => setForm((prev) => ({ ...prev, description: event.target.value }))}
            />
          </label>

          <button type="submit" className="border px-3 py-1">
            Create Kingdom
          </button>
        </form>
      </div>

      <h3 className="text-lg font-semibold">Existing Kingdoms</h3>
      <label className="block panel">
        <span className="mr-2">Search</span>
        <input
          className="border px-2 py-1"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Filter by name, capital, government, traits"
        />
      </label>
      <p className="text-sm">
        Showing {filteredKingdoms.length} of {state.kingdoms.length} kingdoms
      </p>

      {state.kingdoms.length === 0 ? (
        <p className="empty-state">No kingdoms yet. Create your first kingdom using the form above.</p>
      ) : filteredKingdoms.length === 0 ? (
        <p className="empty-state">No kingdoms match your filter.</p>
      ) : (
        <ul className="space-y-3">
          {filteredKingdoms.map((kingdom) => {
            const isEditing = editingId === kingdom.id;

            return (
              <li key={kingdom.id} className="border p-3">
                {isEditing ? (
                  <div className="space-y-2">
                    <h4 className="font-semibold">Editing: {kingdom.name}</h4>

                    <label className="block">
                      <span className="mr-2">Name</span>
                      <input
                        className="border px-2 py-1"
                        value={editForm.name}
                        onChange={(event) =>
                          setEditForm((prev) => ({ ...prev, name: event.target.value }))
                        }
                      />
                    </label>
                    {editErrors.name ? <p className="text-red-700">{editErrors.name}</p> : null}

                    <label className="block">
                      <span className="mr-2">Capital</span>
                      <input
                        className="border px-2 py-1"
                        value={editForm.capital}
                        onChange={(event) =>
                          setEditForm((prev) => ({ ...prev, capital: event.target.value }))
                        }
                      />
                    </label>
                    {editErrors.capital ? <p className="text-red-700">{editErrors.capital}</p> : null}

                    <label className="block">
                      <span className="mr-2">Government Type</span>
                      <input
                        className="border px-2 py-1"
                        value={editForm.governmentType}
                        onChange={(event) =>
                          setEditForm((prev) => ({ ...prev, governmentType: event.target.value }))
                        }
                      />
                    </label>
                    {editErrors.governmentType ? (
                      <p className="text-red-700">{editErrors.governmentType}</p>
                    ) : null}

                    <label className="block">
                      <span className="mr-2">Population</span>
                      <input
                        className="border px-2 py-1"
                        type="number"
                        min={0}
                        value={editForm.population}
                        onChange={(event) =>
                          setEditForm((prev) => ({ ...prev, population: event.target.value }))
                        }
                      />
                    </label>
                    {editErrors.population ? (
                      <p className="text-red-700">{editErrors.population}</p>
                    ) : null}

                    <label className="block">
                      <span className="mr-2">Traits (comma-separated)</span>
                      <input
                        className="border px-2 py-1"
                        value={editForm.traits}
                        onChange={(event) =>
                          setEditForm((prev) => ({ ...prev, traits: event.target.value }))
                        }
                      />
                    </label>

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

                    <div className="space-x-2">
                      <button
                        type="button"
                        className="border px-3 py-1"
                        onClick={() => saveEdit(kingdom.id)}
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
                    <p>
                      <strong>Traits:</strong> {kingdom.traits.join(", ") || "None"}
                    </p>
                    <p>
                      <strong>Description:</strong> {kingdom.description || "None"}
                    </p>
                    <p>
                      <strong>ID:</strong> {kingdom.id}
                    </p>
                    <div className="mt-2 space-x-2">
                      <Link href={`/kingdoms/${kingdom.id}`} className="inline-block border px-3 py-1">
                        View
                      </Link>
                      <button
                        type="button"
                        className="border px-3 py-1"
                        onClick={() => beginEdit(kingdom)}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        className="border px-3 py-1"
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
    </PageShell>
  );
}

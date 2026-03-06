"use client";

import { useState, type FormEvent } from "react";
import { makeId } from "@/lib/id";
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

export default function KingdomsPage() {
  const { state, actions } = useAppState();
  const [form, setForm] = useState<FormValues>(INITIAL_FORM);
  const [errors, setErrors] = useState<FormErrors>({});

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const nextErrors: FormErrors = {};
    const name = form.name.trim();
    const capital = form.capital.trim();
    const governmentType = form.governmentType.trim();
    const populationNumber = Number.parseInt(form.population, 10);

    if (name.length === 0) {
      nextErrors.name = "Name is required.";
    }
    if (capital.length === 0) {
      nextErrors.capital = "Capital is required.";
    }
    if (governmentType.length === 0) {
      nextErrors.governmentType = "Government type is required.";
    }
    if (!Number.isFinite(populationNumber) || populationNumber < 0) {
      nextErrors.population = "Population must be 0 or greater.";
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    const traits = form.traits
      .split(",")
      .map((trait) => trait.trim())
      .filter((trait) => trait.length > 0);

    actions.addKingdom({
      id: makeId(),
      name,
      capital,
      governmentType,
      population: populationNumber,
      traits,
      description: form.description.trim(),
      createdAt: Date.now(),
    });

    setErrors({});
    setForm(INITIAL_FORM);
  };

  return (
    <section className="space-y-4">
      <h2 className="text-2xl font-semibold">Kingdoms</h2>

      <div className="border p-3">
        <h3 className="text-lg font-semibold">Create Kingdom</h3>
        <form className="mt-2 space-y-2" onSubmit={handleSubmit}>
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

      {state.kingdoms.length === 0 ? (
        <p>No kingdoms yet.</p>
      ) : (
        <ul className="space-y-3">
          {state.kingdoms.map((kingdom) => (
            <li key={kingdom.id} className="border p-3">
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
                <strong>ID:</strong> {kingdom.id}
              </p>
              <button
                type="button"
                className="mt-2 border px-3 py-1"
                onClick={() => actions.deleteKingdom(kingdom.id)}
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

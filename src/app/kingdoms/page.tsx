"use client";

import { makeId } from "@/lib/id";
import { useAppState } from "@/state/AppStateProvider";

export default function KingdomsPage() {
  const { state, actions } = useAppState();

  const addDummyKingdom = () => {
    const id = makeId();

    actions.addKingdom({
      id,
      name: `Kingdom ${state.kingdoms.length + 1}`,
      capital: "Stonewatch",
      governmentType: "Monarchy",
      population: 125000,
      traits: ["militaristic", "trade-focused"],
      description: "A sample kingdom used to test state CRUD behavior.",
      createdAt: Date.now(),
    });
  };

  return (
    <section className="space-y-4">
      <h2 className="text-2xl font-semibold">Kingdoms</h2>

      <button type="button" className="border px-3 py-1" onClick={addDummyKingdom}>
        Add Dummy Kingdom
      </button>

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

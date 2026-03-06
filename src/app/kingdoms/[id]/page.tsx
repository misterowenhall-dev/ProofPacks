"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useAppState } from "@/state/AppStateProvider";

export default function KingdomDetailPage() {
  const params = useParams<{ id: string }>();
  const { state } = useAppState();

  const kingdomId = params.id;
  const kingdom = state.kingdoms.find((item) => item.id === kingdomId);

  if (!kingdom) {
    return (
      <section className="space-y-4">
        <h2 className="text-2xl font-semibold">Kingdom Detail</h2>
        <p className="empty-state">Kingdom not found.</p>
        <Link href="/kingdoms" className="inline-block border px-3 py-1 no-underline">
          Back to Kingdoms
        </Link>
      </section>
    );
  }

  return (
    <section className="space-y-4">
      <h2 className="text-2xl font-semibold">{kingdom.name}</h2>
      <div className="panel space-y-2">
        <p>
          <strong>Capital:</strong> {kingdom.capital}
        </p>
        <p>
          <strong>Government Type:</strong> {kingdom.governmentType}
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
        <p>
          <strong>Created At:</strong> {new Date(kingdom.createdAt).toLocaleString()}
        </p>
      </div>
      <Link href="/kingdoms" className="inline-block border px-3 py-1 no-underline">
        Back to Kingdoms
      </Link>
    </section>
  );
}

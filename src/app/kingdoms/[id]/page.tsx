"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { PageShell } from "@/components/page-shell";
import { useAppState } from "@/state/AppStateProvider";

export default function KingdomDetailPage() {
  const params = useParams<{ id: string }>();
  const { state } = useAppState();

  const kingdomId = params.id;
  const kingdom = state.kingdoms.find((item) => item.id === kingdomId);

  if (!kingdom) {
    return (
      <PageShell title="Kingdom Detail">
        <p className="empty-state">Kingdom not found.</p>
        <Link
          href="/kingdoms"
          className="btn btn-secondary inline-block w-full text-center no-underline sm:w-auto"
        >
          Back to Kingdoms
        </Link>
      </PageShell>
    );
  }

  return (
    <PageShell title={kingdom.name} intro="Kingdom overview">
      <div className="section-card space-y-3">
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
      <Link
        href="/kingdoms"
        className="btn btn-secondary inline-block w-full text-center no-underline sm:w-auto"
      >
        Back to Kingdoms
      </Link>
    </PageShell>
  );
}

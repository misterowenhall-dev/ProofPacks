"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { PageShell } from "@/components/page-shell";
import { useAppState } from "@/state/AppStateProvider";

const RELATIONSHIP_LABEL: Record<string, string> = {
  ally: "Allied with",
  enemy: "Enemy of",
  neutral: "Neutral with",
  trade: "Trade relationship with",
  vassal: "Vassal relationship with",
};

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

  const relationships = state.relationships.filter(
    (relationship) =>
      relationship.kingdomAId === kingdom.id || relationship.kingdomBId === kingdom.id,
  );
  const kingdomNameById = new Map(state.kingdoms.map((item) => [item.id, item.name]));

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

      <div className="section-card space-y-3">
        <h3 className="text-xl font-semibold">Diplomacy</h3>
        {relationships.length === 0 ? (
          <p className="empty-state">This kingdom has no recorded relationships yet.</p>
        ) : (
          <ul className="space-y-2">
            {relationships.map((relationship) => {
              const otherKingdomId =
                relationship.kingdomAId === kingdom.id
                  ? relationship.kingdomBId
                  : relationship.kingdomAId;
              const otherKingdomName =
                kingdomNameById.get(otherKingdomId) ?? `Unknown Kingdom (${otherKingdomId})`;
              const relationshipLabel =
                RELATIONSHIP_LABEL[relationship.type] ?? `${relationship.type} relationship with`;

              return (
                <li key={relationship.id} className="panel space-y-1">
                  <p>
                    <strong>{relationshipLabel}</strong> {otherKingdomName}
                  </p>
                  {relationship.description ? <p>{relationship.description}</p> : null}
                  <p className="muted text-sm">
                    <strong>ID:</strong> {relationship.id}
                  </p>
                </li>
              );
            })}
          </ul>
        )}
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

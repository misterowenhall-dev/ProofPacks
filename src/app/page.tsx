"use client";

import { ImportExportControls } from "@/components/import-export-controls";
import { useAppState } from "@/state/AppStateProvider";

export default function HomePage() {
  const { state } = useAppState();

  return (
    <section className="space-y-2">
      <h2 className="text-2xl font-semibold">Home</h2>
      <p>Welcome. Start building your fantasy world here.</p>
      <p>
        <strong>World:</strong> {state.worldSettings.worldName}
      </p>
      <p>
        <strong>Kingdoms:</strong> {state.kingdoms.length}
      </p>
      <p>
        <strong>Events:</strong> {state.events.length}
      </p>
      <ImportExportControls />
    </section>
  );
}

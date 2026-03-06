"use client";

import Link from "next/link";
import { ImportExportControls } from "@/components/import-export-controls";
import { useAppState } from "@/state/AppStateProvider";

export default function HomePage() {
  const { state, actions } = useAppState();

  const handleResetAllData = () => {
    const confirmed = window.confirm("Reset all saved app data?");
    if (!confirmed) {
      return;
    }

    actions.resetState();
  };

  return (
    <section className="space-y-4">
      <h2 className="text-2xl font-semibold">Dashboard</h2>

      <div className="border p-3 space-y-1">
        <p>
          <strong>World:</strong> {state.worldSettings.worldName}
        </p>
        <p>
          <strong>Kingdoms:</strong> {state.kingdoms.length}
        </p>
        <p>
          <strong>Timeline Events:</strong> {state.events.length}
        </p>
        <p>
          <strong>Eras:</strong> {state.worldSettings.eras.length}
        </p>
        <p>
          <strong>Calendar Months:</strong> {state.worldSettings.calendar.months.length}
        </p>
      </div>

      <div className="space-x-2">
        <Link href="/settings" className="inline-block border px-3 py-1">
          Settings
        </Link>
        <Link href="/kingdoms" className="inline-block border px-3 py-1">
          Kingdoms
        </Link>
        <Link href="/timeline" className="inline-block border px-3 py-1">
          Timeline
        </Link>
      </div>

      <button type="button" className="border px-3 py-1" onClick={handleResetAllData}>
        Reset All Data
      </button>

      <div>
        <h3 className="text-lg font-semibold">Import / Export</h3>
        <ImportExportControls />
      </div>
    </section>
  );
}

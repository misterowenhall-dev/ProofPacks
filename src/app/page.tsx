"use client";

import Link from "next/link";
import { ImportExportControls } from "@/components/import-export-controls";
import { PageShell } from "@/components/page-shell";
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
    <PageShell
      title="Dashboard"
      intro="Track your world at a glance, then jump into settings, kingdoms, or timeline editing."
      actions={
        <>
          <Link href="/settings" className="inline-block border px-3 py-1">
            Settings
          </Link>
          <Link href="/kingdoms" className="inline-block border px-3 py-1">
            Kingdoms
          </Link>
          <Link href="/timeline" className="inline-block border px-3 py-1">
            Timeline
          </Link>
        </>
      }
    >

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <div className="panel">
          <p className="muted text-sm">World</p>
          <p className="text-lg font-semibold">{state.worldSettings.worldName}</p>
        </div>
        <div className="panel">
          <p className="muted text-sm">Kingdoms</p>
          <p className="text-lg font-semibold">{state.kingdoms.length}</p>
        </div>
        <div className="panel">
          <p className="muted text-sm">Timeline Events</p>
          <p className="text-lg font-semibold">{state.events.length}</p>
        </div>
        <div className="panel">
          <p className="muted text-sm">Eras</p>
          <p className="text-lg font-semibold">{state.worldSettings.eras.length}</p>
        </div>
        <div className="panel">
          <p className="muted text-sm">Calendar Months</p>
          <p className="text-lg font-semibold">{state.worldSettings.calendar.months.length}</p>
        </div>
      </div>

      <button type="button" className="border px-3 py-1" onClick={handleResetAllData}>
        Reset All Data
      </button>

      <div className="space-y-2">
        <h3 className="text-lg font-semibold">Data Portability</h3>
        <p className="muted">Export your world to JSON or import a saved world file.</p>
        <ImportExportControls />
      </div>
    </PageShell>
  );
}

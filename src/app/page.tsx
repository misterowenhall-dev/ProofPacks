"use client";

import Link from "next/link";
import { ImportExportControls } from "@/components/import-export-controls";
import { PageShell } from "@/components/page-shell";
import { useAppState } from "@/state/AppStateProvider";

function ActionCard({ href, title, description }: { href: string; title: string; description: string }) {
  return (
    <Link
      href={href}
      className="panel block space-y-1 transition-colors hover:border-[rgba(229,201,151,0.55)] hover:bg-[rgba(28,40,46,0.88)] hover:no-underline"
    >
      <p className="text-lg font-semibold text-[var(--text-heading)]">{title}</p>
      <p className="muted text-sm">{description}</p>
    </Link>
  );
}

function StatCard({ label, value, helper }: { label: string; value: string | number; helper?: string }) {
  return (
    <div className="panel space-y-1">
      <p className="muted text-sm uppercase tracking-wide">{label}</p>
      <p className="text-2xl font-semibold">{value}</p>
      {helper ? <p className="muted text-sm">{helper}</p> : null}
    </div>
  );
}

export default function HomePage() {
  const { state, actions } = useAppState();

  const handleResetAllData = () => {
    const confirmed = window.confirm("Reset all saved app data?");
    if (!confirmed) {
      return;
    }

    actions.resetState();
  };

  const kingdomCount = state.kingdoms.length;
  const eventCount = state.events.length;
  const eraCount = state.worldSettings.eras.length;
  const monthCount = state.worldSettings.calendar.months.length;

  return (
    <PageShell
      title="Dashboard"
      intro="Track your world at a glance, then jump into settings, kingdoms, or timeline editing."
    >
      <section className="panel-strong space-y-4 p-5 md:p-6">
        <div className="space-y-2">
          <p className="muted text-sm uppercase tracking-wide">Current World</p>
          <h3 className="text-3xl font-semibold">{state.worldSettings.worldName}</h3>
          <p className="muted max-w-2xl text-sm">
            Use this dashboard to review your world structure, move into editing flows, and keep your data portable.
          </p>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <ActionCard
            href="/settings"
            title="World Settings"
            description="Edit world name, calendar months, weekdays, and eras."
          />
          <ActionCard
            href="/kingdoms"
            title="Kingdoms"
            description="Create, browse, and manage all kingdoms in your world."
          />
          <ActionCard
            href="/timeline"
            title="Timeline"
            description="Create and organize events across eras and linked kingdoms."
          />
        </div>
      </section>

      <section className="space-y-3">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between sm:gap-2">
          <h3>World Summary</h3>
          <p className="muted text-sm">Overview of your current saved state</p>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            label="Kingdoms"
            value={kingdomCount}
            helper={kingdomCount === 0 ? "Create your first kingdom in the Kingdoms section." : undefined}
          />
          <StatCard
            label="Timeline Events"
            value={eventCount}
            helper={eventCount === 0 ? "Create your first event in Timeline." : undefined}
          />
          <StatCard label="Eras" value={eraCount} />
          <StatCard label="Calendar Months" value={monthCount} />
        </div>
      </section>

      <section className="grid gap-4 lg:grid-cols-[1fr_auto] lg:items-start">
        <div className="panel space-y-2">
          <h3>Data Portability</h3>
          <p className="muted text-sm">Export your world to JSON or import a saved world file.</p>
          <ImportExportControls />
        </div>

        <div className="panel space-y-2 lg:min-w-56">
          <h3>Danger Zone</h3>
          <p className="muted text-sm">This clears your current saved app state and restores defaults.</p>
          <button type="button" className="btn btn-danger w-full" onClick={handleResetAllData}>
            Reset All Data
          </button>
        </div>
      </section>
    </PageShell>
  );
}

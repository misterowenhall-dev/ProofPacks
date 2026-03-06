"use client";

import { useState, type ChangeEvent } from "react";
import { exportStateToJsonFile, importStateFromJsonFile } from "@/lib/importExport";
import { useAppState } from "@/state/AppStateProvider";

type Message = {
  type: "success" | "error";
  text: string;
};

export function ImportExportControls() {
  const { state, actions } = useAppState();
  const [message, setMessage] = useState<Message | null>(null);

  const handleExport = () => {
    const ok = exportStateToJsonFile(state);

    if (!ok) {
      setMessage({ type: "error", text: "Export failed in this environment." });
      return;
    }

    setMessage({ type: "success", text: "Export started." });
  };

  const handleImport = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];

    if (!file) {
      return;
    }

    try {
      const nextState = await importStateFromJsonFile(file);
      actions.importState(nextState);
      setMessage({ type: "success", text: "Import successful." });
    } catch {
      setMessage({ type: "error", text: "Import failed. Please use a valid JSON file." });
    } finally {
      // Allow selecting the same file again for repeated testing.
      event.target.value = "";
    }
  };

  return (
    <section className="panel space-y-3">
      <h3 className="text-lg font-semibold">Import / Export</h3>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <button type="button" className="w-full border px-3 py-2 sm:w-auto" onClick={handleExport}>
          Export JSON
        </button>
        <input
          className="min-h-0 p-0"
          type="file"
          accept=".json,application/json"
          onChange={handleImport}
        />
      </div>
      {message ? (
        <p className={message.type === "error" ? "status-error" : "status-ok"}>{message.text}</p>
      ) : null}
    </section>
  );
}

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
    <section className="space-y-2 border p-3">
      <h3 className="text-lg font-semibold">Import / Export</h3>
      <div className="flex flex-wrap items-center gap-3">
        <button type="button" className="border px-3 py-1" onClick={handleExport}>
          Export JSON
        </button>
        <input type="file" accept=".json,application/json" onChange={handleImport} />
      </div>
      {message ? (
        <p className={message.type === "error" ? "text-red-700" : "text-green-700"}>{message.text}</p>
      ) : null}
    </section>
  );
}

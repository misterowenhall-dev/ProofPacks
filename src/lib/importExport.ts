import { migrateState } from "@/lib/storage";
import type { AppState } from "@/lib/types";
import { isRecord } from "@/lib/validate";

export const DEFAULT_EXPORT_FILENAME = "fantasy-kingdom-world.json";

export function exportStateToJsonFile(
  state: AppState,
  filename: string = DEFAULT_EXPORT_FILENAME,
): boolean {
  if (typeof window === "undefined" || typeof document === "undefined") {
    return false;
  }

  try {
    const safeState = migrateState(state);
    const json = JSON.stringify(safeState, null, 2);
    const blob = new Blob([json], { type: "application/json" });
    const url = window.URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    window.URL.revokeObjectURL(url);
    return true;
  } catch {
    return false;
  }
}

export async function importStateFromJsonFile(file: File): Promise<AppState> {
  const rawText = await file.text();

  let parsed: unknown;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    throw new Error("Invalid JSON file.");
  }

  if (!isRecord(parsed)) {
    throw new Error("Invalid JSON file.");
  }

  return migrateState(parsed);
}

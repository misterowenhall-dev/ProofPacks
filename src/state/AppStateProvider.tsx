"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { DEFAULT_STATE } from "@/lib/defaults";
import { loadState, migrateState, saveState } from "@/lib/storage";
import type { AppState, Kingdom, TimelineEvent, WorldSettings } from "@/lib/types";

type AppStateActions = {
  setWorldSettings: (worldSettings: WorldSettings) => void;
  addKingdom: (kingdom: Kingdom) => void;
  updateKingdom: (id: string, updates: Partial<Kingdom>) => void;
  deleteKingdom: (id: string) => void;
  addEvent: (event: TimelineEvent) => void;
  updateEvent: (id: string, updates: Partial<TimelineEvent>) => void;
  deleteEvent: (id: string) => void;
  resetState: () => void;
  importState: (nextState: AppState) => void;
};

export type AppStateContextValue = {
  state: AppState;
  actions: AppStateActions;
};

const AppStateContext = createContext<AppStateContextValue | undefined>(undefined);

function getFreshDefaultState(): AppState {
  return migrateState(DEFAULT_STATE);
}

export function AppStateProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState>(getFreshDefaultState);
  const [isHydrated, setIsHydrated] = useState(false);

  useEffect(() => {
    setState(loadState());
    setIsHydrated(true);
  }, []);

  useEffect(() => {
    // Save only after client hydration/load to avoid writing a transient initial fallback.
    if (!isHydrated) {
      return;
    }

    saveState(state);
  }, [isHydrated, state]);

  const setWorldSettings = useCallback((worldSettings: WorldSettings) => {
    setState((prev) => ({
      ...prev,
      worldSettings,
    }));
  }, []);

  const addKingdom = useCallback((kingdom: Kingdom) => {
    setState((prev) => ({
      ...prev,
      kingdoms: [...prev.kingdoms, kingdom],
    }));
  }, []);

  const updateKingdom = useCallback((id: string, updates: Partial<Kingdom>) => {
    setState((prev) => ({
      ...prev,
      kingdoms: prev.kingdoms.map((kingdom) =>
        kingdom.id === id ? { ...kingdom, ...updates, id: kingdom.id } : kingdom,
      ),
    }));
  }, []);

  const deleteKingdom = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      kingdoms: prev.kingdoms.filter((kingdom) => kingdom.id !== id),
      events: prev.events.map((event) => ({
        ...event,
        kingdomsInvolved: event.kingdomsInvolved.filter((kingdomId) => kingdomId !== id),
      })),
    }));
  }, []);

  const addEvent = useCallback((event: TimelineEvent) => {
    setState((prev) => ({
      ...prev,
      events: [...prev.events, event],
    }));
  }, []);

  const updateEvent = useCallback((id: string, updates: Partial<TimelineEvent>) => {
    setState((prev) => ({
      ...prev,
      events: prev.events.map((event) => (event.id === id ? { ...event, ...updates, id: event.id } : event)),
    }));
  }, []);

  const deleteEvent = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      events: prev.events.filter((event) => event.id !== id),
    }));
  }, []);

  const resetState = useCallback(() => {
    setState(getFreshDefaultState());
  }, []);

  const importState = useCallback((nextState: AppState) => {
    setState(migrateState(nextState));
  }, []);

  const actions = useMemo<AppStateActions>(
    () => ({
      setWorldSettings,
      addKingdom,
      updateKingdom,
      deleteKingdom,
      addEvent,
      updateEvent,
      deleteEvent,
      resetState,
      importState,
    }),
    [
      setWorldSettings,
      addKingdom,
      updateKingdom,
      deleteKingdom,
      addEvent,
      updateEvent,
      deleteEvent,
      resetState,
      importState,
    ],
  );

  const value = useMemo<AppStateContextValue>(
    () => ({
      state,
      actions,
    }),
    [state, actions],
  );

  return <AppStateContext.Provider value={value}>{children}</AppStateContext.Provider>;
}

export function useAppState(): AppStateContextValue {
  const context = useContext(AppStateContext);

  if (!context) {
    throw new Error("useAppState must be used within an AppStateProvider.");
  }

  return context;
}

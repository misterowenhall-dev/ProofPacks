"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type PropsWithChildren,
} from "react";
import { DEFAULT_STATE } from "@/lib/defaults";
import { loadState, migrateState, saveState, STATE_VERSION } from "@/lib/storage";
import type {
  AppState,
  Kingdom,
  KingdomRelationship,
  TimelineEvent,
  WorldSettings,
} from "@/lib/types";

type AppStateActions = {
  setWorldSettings(worldSettings: WorldSettings): void;
  addKingdom(kingdom: Kingdom): void;
  updateKingdom(id: string, updates: Partial<Kingdom>): void;
  deleteKingdom(id: string): void;
  addEvent(eventItem: TimelineEvent): void;
  updateEvent(id: string, updates: Partial<TimelineEvent>): void;
  deleteEvent(id: string): void;
  addRelationship(relationship: KingdomRelationship): void;
  updateRelationship(id: string, updates: Partial<KingdomRelationship>): void;
  deleteRelationship(id: string): void;
  resetState(): void;
  importState(nextState: AppState): void;
};

type AppStateContextValue = {
  state: AppState;
  actions: AppStateActions;
};

const AppStateContext = createContext<AppStateContextValue | null>(null);

export function AppStateProvider({ children }: PropsWithChildren) {
  const [state, setState] = useState<AppState>(() => {
    try {
      return migrateState(loadState());
    } catch {
      return { ...DEFAULT_STATE, version: STATE_VERSION };
    }
  });

  useEffect(() => {
    saveState(state);
  }, [state]);

  const actions = useMemo<AppStateActions>(
    () => ({
      setWorldSettings(worldSettings) {
        setState((prev) => ({
          ...prev,
          worldSettings,
        }));
      },
      addKingdom(kingdom) {
        setState((prev) => ({
          ...prev,
          kingdoms: [...prev.kingdoms, kingdom],
        }));
      },
      updateKingdom(id, updates) {
        setState((prev) => ({
          ...prev,
          kingdoms: prev.kingdoms.map((kingdom) =>
            kingdom.id === id ? { ...kingdom, ...updates, id: kingdom.id } : kingdom,
          ),
        }));
      },
      deleteKingdom(id) {
        setState((prev) => ({
          ...prev,
          kingdoms: prev.kingdoms.filter((kingdom) => kingdom.id !== id),
          events: prev.events.map((eventItem) => ({
            ...eventItem,
            kingdomsInvolved: eventItem.kingdomsInvolved.filter((kingdomId) => kingdomId !== id),
          })),
          relationships: prev.relationships.filter(
            (relationship) => relationship.kingdomAId !== id && relationship.kingdomBId !== id,
          ),
        }));
      },
      addEvent(eventItem) {
        setState((prev) => ({
          ...prev,
          events: [...prev.events, eventItem],
        }));
      },
      updateEvent(id, updates) {
        setState((prev) => ({
          ...prev,
          events: prev.events.map((eventItem) =>
            eventItem.id === id ? { ...eventItem, ...updates, id: eventItem.id } : eventItem,
          ),
        }));
      },
      deleteEvent(id) {
        setState((prev) => ({
          ...prev,
          events: prev.events.filter((eventItem) => eventItem.id !== id),
        }));
      },
      addRelationship(relationship) {
        setState((prev) => {
          if (
            relationship.kingdomAId === relationship.kingdomBId ||
            !prev.kingdoms.some((kingdom) => kingdom.id === relationship.kingdomAId) ||
            !prev.kingdoms.some((kingdom) => kingdom.id === relationship.kingdomBId)
          ) {
            return prev;
          }

          return {
            ...prev,
            relationships: [...prev.relationships, relationship],
          };
        });
      },
      updateRelationship(id, updates) {
        setState((prev) => ({
          ...prev,
          relationships: prev.relationships.map((relationship) => {
            if (relationship.id !== id) {
              return relationship;
            }

            const next = { ...relationship, ...updates, id: relationship.id };
            const kingdomExists =
              prev.kingdoms.some((kingdom) => kingdom.id === next.kingdomAId) &&
              prev.kingdoms.some((kingdom) => kingdom.id === next.kingdomBId);
            if (!kingdomExists || next.kingdomAId === next.kingdomBId) {
              return relationship;
            }
            return next;
          }),
        }));
      },
      deleteRelationship(id) {
        setState((prev) => ({
          ...prev,
          relationships: prev.relationships.filter((relationship) => relationship.id !== id),
        }));
      },
      resetState() {
        setState({
          ...DEFAULT_STATE,
          version: STATE_VERSION,
        });
      },
      importState(nextState) {
        setState(migrateState(nextState));
      },
    }),
    [],
  );

  return <AppStateContext.Provider value={{ state, actions }}>{children}</AppStateContext.Provider>;
}

export function useAppState(): AppStateContextValue {
  const value = useContext(AppStateContext);
  if (!value) {
    throw new Error("useAppState must be used within AppStateProvider");
  }
  return value;
}

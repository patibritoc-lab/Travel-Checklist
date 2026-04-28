import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { mergeChecklistItems } from "./merge-checklist";
import { buildChecklistForTrip } from "./trip-items";
import type { ChecklistItem, Trip, TripTypeId, UserSession } from "./types";

const now = () => Date.now();

type State = {
  session: UserSession | null;
  trips: Trip[];
  setSession: (session: UserSession | null) => void;
  replaceTrips: (trips: Trip[]) => void;
  addTrip: (p: {
    name: string;
    template: TripTypeId;
    startDate: string;
    endDate: string;
    passportCountry: string;
    destinationCountry: string;
  }) => string;
  updateTrip: (id: string, patch: Partial<Pick<Trip, "name" | "startDate" | "endDate" | "passportCountry" | "destinationCountry" | "template">>) => void;
  setItems: (tripId: string, items: ChecklistItem[]) => void;
  setItemDone: (tripId: string, itemId: string, done: boolean) => void;
  updateItem: (tripId: string, itemId: string, patch: Partial<ChecklistItem>) => void;
  addItem: (tripId: string, title: string, category: string) => void;
  deleteTrip: (id: string) => void;
  setShareInfo: (tripId: string, s: { shareId: string; viewerToken: string; editorToken: string }) => void;
  applyMergedItems: (tripId: string, remote: ChecklistItem[]) => void;
  replaceTrip: (t: Trip) => void;
};

function touchItem(i: ChecklistItem, patch: Partial<ChecklistItem>) {
  return { ...i, ...patch, updatedAt: now() } as ChecklistItem;
}

export const useTripStore = create<State>()(
  persist(
    (set) => ({
      session: null,
      trips: [],
      setSession: (session) => set({ session }),
      replaceTrips: (trips) => set({ trips }),
      addTrip: (p) => {
        const id = crypto.randomUUID();
        const items = buildChecklistForTrip(
          p.template,
          p.passportCountry,
          p.destinationCountry,
          p.startDate
        );
        set((s) => ({
          trips: [
            {
              id,
              name: p.name,
              template: p.template,
              startDate: p.startDate,
              endDate: p.endDate,
              passportCountry: p.passportCountry,
              destinationCountry: p.destinationCountry,
              items,
              createdAt: now(),
              updatedAt: now(),
            },
            ...s.trips,
          ],
        }));
        return id;
      },
      updateTrip: (id, patch) => {
        set((s) => ({
          trips: s.trips.map((t) =>
            t.id === id ? { ...t, ...patch, updatedAt: now() } : t
          ),
        }));
      },
      setItems: (tripId, items) => {
        set((s) => ({
          trips: s.trips.map((t) =>
            t.id === tripId ? { ...t, items, updatedAt: now() } : t
          ),
        }));
      },
      setItemDone: (tripId, itemId, done) => {
        set((s) => ({
          trips: s.trips.map((t) => {
            if (t.id !== tripId) return t;
            return {
              ...t,
              items: t.items.map((i) =>
                i.id === itemId ? touchItem(i, { done }) : i
              ),
              updatedAt: now(),
            };
          }),
        }));
      },
      updateItem: (tripId, itemId, patch) => {
        set((s) => ({
          trips: s.trips.map((t) => {
            if (t.id !== tripId) return t;
            return {
              ...t,
              items: t.items.map((i) =>
                i.id === itemId ? touchItem(i, patch) : i
              ),
              updatedAt: now(),
            };
          }),
        }));
      },
      addItem: (tripId, title, category) => {
        set((s) => ({
          trips: s.trips.map((t) => {
            if (t.id !== tripId) return t;
            const n: ChecklistItem = {
              id: crypto.randomUUID(),
              title: title.trim(),
              category,
              done: false,
              updatedAt: now(),
            };
            return { ...t, items: [n, ...t.items], updatedAt: now() };
          }),
        }));
      },
      deleteTrip: (id) => {
        set((s) => ({ trips: s.trips.filter((t) => t.id !== id) }));
      },
      setShareInfo: (tripId, s) => {
        set((state) => ({
          trips: state.trips.map((t) =>
            t.id === tripId
              ? { ...t, shareId: s.shareId, viewerToken: s.viewerToken, editorToken: s.editorToken }
              : t
          ),
        }));
      },
      applyMergedItems: (tripId, remote) => {
        set((s) => ({
          trips: s.trips.map((t) => {
            if (t.id !== tripId) return t;
            const merged = mergeChecklistItems(t.items, remote);
            return { ...t, items: merged, updatedAt: now() };
          }),
        }));
      },
      replaceTrip: (trip) => {
        set((s) => ({ trips: s.trips.map((t) => (t.id === trip.id ? trip : t)) }));
      },
    }),
    {
      name: "travel-checklist-v1",
      storage: createJSONStorage(() => localStorage),
      partialize: (s) => ({
        session: s.session,
        trips: s.trips,
      }),
    }
  )
);
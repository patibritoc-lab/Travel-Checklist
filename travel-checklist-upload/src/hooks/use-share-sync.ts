"use client";

import type { ChecklistItem } from "@/lib/types";
import { useTripStore } from "@/lib/trip-store";
import { useCallback, useEffect, useRef } from "react";

/**
 * Pushes the owner checklist to the shared file when the trip changes, and
 * periodically pulls remote items so a partner’s edits can merge in.
 */
export function useShareSync(
  tripId: string,
  hasShare: boolean
) {
  const shareId = useTripStore((s) => s.trips.find((t) => t.id === tripId)?.shareId);
  const token = useTripStore((s) => s.trips.find((t) => t.id === tripId)?.editorToken);
  const trip = useTripStore((s) => s.trips.find((t) => t.id === tripId));
  const applyMerged = useTripStore((s) => s.applyMergedItems);
  const deb = useRef<ReturnType<typeof setTimeout> | null>(null);

  const push = useCallback(() => {
    if (!hasShare || !shareId || !token || !trip) return;
    const body = {
      token,
      items: trip.items,
      tripName: trip.name,
    };
    void fetch(`/api/shares/${shareId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
  }, [hasShare, shareId, token, trip]);

  useEffect(() => {
    if (!hasShare || !trip) return;
    if (deb.current) clearTimeout(deb.current);
    deb.current = setTimeout(() => {
      push();
    }, 600);
    return () => {
      if (deb.current) clearTimeout(deb.current);
    };
  }, [hasShare, trip, push]);

  const pull = useCallback(async () => {
    if (!hasShare || !shareId || !token) return;
    const r = await fetch(
      `/api/shares/${shareId}?t=${encodeURIComponent(token)}`
    );
    if (!r.ok) return;
    const j = (await r.json()) as { items: ChecklistItem[] };
    if (j.items) applyMerged(tripId, j.items);
  }, [hasShare, shareId, token, tripId, applyMerged]);

  useEffect(() => {
    if (!hasShare) return;
    const i = setInterval(() => {
      void pull();
    }, 20_000);
    return () => clearInterval(i);
  }, [hasShare, pull]);
}

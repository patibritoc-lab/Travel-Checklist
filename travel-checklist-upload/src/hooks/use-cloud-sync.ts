"use client";

import { getSupabaseBrowser, hasSupabaseBrowserEnv } from "@/lib/supabase-browser";
import { useTripStore } from "@/lib/trip-store";
import type { Trip, TripTypeId } from "@/lib/types";
import { useEffect, useRef } from "react";

type TripRow = {
  id: string;
  owner_id: string;
  name: string;
  template: TripTypeId;
  start_date: string;
  end_date: string;
  passport_country: string;
  destination_country: string;
  items: Trip["items"];
  share_id: string | null;
  viewer_token: string | null;
  editor_token: string | null;
  created_at: string;
  updated_at: string;
};

function rowToTrip(row: TripRow): Trip {
  return {
    id: row.id,
    name: row.name,
    template: row.template,
    startDate: row.start_date,
    endDate: row.end_date,
    passportCountry: row.passport_country,
    destinationCountry: row.destination_country,
    items: (row.items ?? []) as Trip["items"],
    createdAt: Date.parse(row.created_at) || Date.now(),
    updatedAt: Date.parse(row.updated_at) || Date.now(),
    shareId: row.share_id ?? undefined,
    viewerToken: row.viewer_token ?? undefined,
    editorToken: row.editor_token ?? undefined,
  };
}

function tripToUpsert(trip: Trip, ownerId: string) {
  return {
    id: trip.id,
    owner_id: ownerId,
    name: trip.name,
    template: trip.template,
    start_date: trip.startDate,
    end_date: trip.endDate,
    passport_country: trip.passportCountry,
    destination_country: trip.destinationCountry,
    items: trip.items,
    share_id: trip.shareId ?? null,
    viewer_token: trip.viewerToken ?? null,
    editor_token: trip.editorToken ?? null,
    updated_at: new Date(trip.updatedAt ?? Date.now()).toISOString(),
  };
}

export function useCloudSync() {
  const session = useTripStore((s) => s.session);
  const trips = useTripStore((s) => s.trips);
  const setSession = useTripStore((s) => s.setSession);
  const replaceTrips = useTripStore((s) => s.replaceTrips);
  const initialized = useRef(false);
  const hydrating = useRef(false);
  const lastPushedSig = useRef("");

  useEffect(() => {
    const supabase = getSupabaseBrowser();
    if (!supabase) return;
    let alive = true;

    void supabase.auth.getSession().then(({ data }) => {
      if (!alive) return;
      const user = data.session?.user;
      if (user?.email) {
        setSession({
          userId: user.id,
          email: user.email,
          loggedInAt: Date.now(),
        });
      } else {
        setSession(null);
      }
      initialized.current = true;
    });

    const { data: sub } = supabase.auth.onAuthStateChange((_evt, sess) => {
      const user = sess?.user;
      if (user?.email) {
        setSession({
          userId: user.id,
          email: user.email,
          loggedInAt: Date.now(),
        });
      } else {
        setSession(null);
        replaceTrips([]);
      }
    });
    return () => {
      alive = false;
      sub.subscription.unsubscribe();
    };
  }, [replaceTrips, setSession]);

  useEffect(() => {
    if (!session?.userId) return;
    const supabase = getSupabaseBrowser();
    if (!supabase) return;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const sb = supabase as any;
    hydrating.current = true;
    void (async () => {
      try {
        const { data, error } = await sb
          .from("trips")
          .select("*")
          .eq("owner_id", session.userId)
          .order("updated_at", { ascending: false });
        if (!error && data) {
          replaceTrips((data as TripRow[]).map(rowToTrip));
        }
      } finally {
        hydrating.current = false;
      }
    })();
  }, [session?.userId, replaceTrips]);

  useEffect(() => {
    if (!hasSupabaseBrowserEnv()) return;
    if (!initialized.current || hydrating.current) return;
    if (!session?.userId) return;
    const supabase = getSupabaseBrowser();
    if (!supabase) return;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const sb = supabase as any;

    const signature = JSON.stringify(
      trips.map((t) => [t.id, t.updatedAt, t.items.length, t.shareId])
    );
    if (signature === lastPushedSig.current) return;
    lastPushedSig.current = signature;

    const timeout = setTimeout(() => {
      const payload = trips.map((t) => tripToUpsert(t, session.userId));
      if (payload.length === 0) {
        void sb.from("trips").delete().eq("owner_id", session.userId);
        return;
      }
      void sb
        .from("trips")
        .upsert(payload, { onConflict: "id" })
        .then(() => {
          const ids = payload.map((p) => p.id);
          const inFilter = `(${ids.map((id) => `"${id}"`).join(",")})`;
          void sb
            .from("trips")
            .delete()
            .eq("owner_id", session.userId)
            .not("id", "in", inFilter);
        });
    }, 700);
    return () => clearTimeout(timeout);
  }, [trips, session?.userId]);
}

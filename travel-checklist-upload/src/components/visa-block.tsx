"use client";

import { VISA_DISCLAIMER } from "@/lib/visa-rules";
import { nameFor } from "@/lib/countries";
import { useTripStore } from "@/lib/trip-store";
import { useCallback, useEffect, useState } from "react";

type VisaRes = {
  kind: string;
  label: string;
  applyBy: string | null;
  needsPreTripApplication: boolean;
  source: string;
  disclaimer?: string;
};

export function VisaBlock({ tripId }: { tripId: string }) {
  const trip = useTripStore((s) => s.trips.find((t) => t.id === tripId));
  const updateItem = useTripStore((s) => s.updateItem);
  const [data, setData] = useState<VisaRes | null>(null);
  const [err, setErr] = useState("");

  const load = useCallback(async () => {
    if (!trip) return;
    setErr("");
    const q = new URLSearchParams({
      passport: trip.passportCountry,
      dest: trip.destinationCountry,
      start: trip.startDate,
    });
    const r = await fetch(`/api/visa-check?${q}`);
    if (!r.ok) {
      setErr("Could not load entry rules");
      return;
    }
    setData((await r.json()) as VisaRes);
  }, [trip]);

  useEffect(() => {
    void load();
  }, [load]);

  if (!trip) return null;

  const applyDeadlineToChecklist = () => {
    if (!data?.applyBy) return;
    updateItem(tripId, "doc-visa", { dueAt: data.applyBy });
  };

  return (
    <section className="surface rounded-2xl p-4">
      <h2 className="text-sm font-medium uppercase tracking-wide soft-label">
        Visa & entry (planning)
      </h2>
      <p className="mt-1 text-sm soft-label">
        {nameFor(trip.passportCountry)} → {nameFor(trip.destinationCountry)}
      </p>
      {err ? <p className="mt-2 text-sm text-amber-400">{err}</p> : null}
      {data ? (
        <div className="mt-3 space-y-2 text-slate-200">
          <p>
            <span className="font-mono text-xs soft-label">{data.kind}</span>{" "}
            — {data.label}
          </p>
          {data.applyBy ? (
            <p>
              Suggested <strong>apply by</strong> (for planning):{" "}
              <span className="text-sky-300">{data.applyBy}</span>
            </p>
          ) : (
            <p className="soft-label">No pre-trip visa application in this model.</p>
          )}
          <p className="text-xs soft-label">Source: {data.source}</p>
          {data.applyBy && data.needsPreTripApplication ? (
            <button
              type="button"
              onClick={applyDeadlineToChecklist}
              className="btn-primary rounded-lg px-3 py-1.5 text-sm hover:brightness-110"
            >
              Set “Confirm visa / entry” due date to this
            </button>
          ) : null}
        </div>
      ) : (
        <p className="mt-2 soft-label">Loading...</p>
      )}
      <p className="mt-3 text-xs soft-label">
        {VISA_DISCLAIMER} {data?.disclaimer}
      </p>
    </section>
  );
}

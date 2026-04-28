"use client";

import { useShareSync } from "@/hooks/use-share-sync";
import { ITEM_CATEGORIES, TRIP_TYPE_OPTIONS } from "@/lib/trip-constants";
import type { ChecklistItem, ItemFilter, Trip, TripTypeId } from "@/lib/types";
import { useTripStore } from "@/lib/trip-store";
import { differenceInCalendarDays, parseISO, startOfDay } from "date-fns";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ShareBlock } from "./share-block";
import { VisaBlock } from "./visa-block";

function labelForType(id: TripTypeId) {
  return TRIP_TYPE_OPTIONS.find((t) => t.id === id)?.label ?? id;
}

function filterList(trip: Trip, f: ItemFilter) {
  const today = startOfDay(new Date());
  const items = trip.items;
  if (f === "all") return items;
  if (f === "open") return items.filter((i) => !i.done);
  if (f === "done") return items.filter((i) => i.done);
  if (f === "due_soon") {
    return items.filter((i) => {
      if (i.done || !i.dueAt) return false;
      const d = startOfDay(parseISO(i.dueAt));
      const days = differenceInCalendarDays(d, today);
      return days >= 0 && days <= 14;
    });
  }
  return items;
}

function byCategory(list: ChecklistItem[]) {
  const m = new Map<string, ChecklistItem[]>();
  for (const it of list) {
    const a = m.get(it.category) ?? [];
    a.push(it);
    m.set(it.category, a);
  }
  return m;
}

export function TripChecklist({ tripId }: { tripId: string }) {
  const router = useRouter();
  const trip = useTripStore((s) => s.trips.find((t) => t.id === tripId) ?? null);
  const setItemDone = useTripStore((s) => s.setItemDone);
  const addItem = useTripStore((s) => s.addItem);
  const deleteTrip = useTripStore((s) => s.deleteTrip);
  const [filter, setFilter] = useState<ItemFilter>("all");
  const [newLine, setNewLine] = useState("");
  const [newCat, setNewCat] = useState<string>("Documents");
  const [remindOn, setRemindOn] = useState(false);
  const [canNotify, setCanNotify] = useState(false);
  const shown = useRef(new Set<string>());

  const hasShare = Boolean(trip?.shareId);
  useShareSync(tripId, hasShare);

  useEffect(() => {
    if (typeof window === "undefined" || !("Notification" in window)) {
      return;
    }
    setCanNotify(true);
    if (Notification.permission === "granted") {
      setRemindOn(true);
    }
  }, []);

  const scan = useCallback(() => {
    if (!remindOn || !trip) return;
    if (Notification.permission !== "granted") return;
    for (const it of trip.items) {
      if (it.done || !it.dueAt) continue;
      const today = startOfDay(new Date());
      const d = startOfDay(parseISO(it.dueAt));
      const days = differenceInCalendarDays(d, today);
      if (days < 0 || days > 14) continue;
      const key = `${it.id}|${it.dueAt}`;
      if (shown.current.has(key)) continue;
      shown.current.add(key);
      new Notification("Trip checklist", {
        body: `${it.title} — due ${it.dueAt}`,
      });
    }
  }, [remindOn, trip]);

  useEffect(() => {
    void scan();
    if (!remindOn) return;
    const t = setInterval(() => {
      void scan();
    }, 60_000);
    return () => clearInterval(t);
  }, [remindOn, scan]);

  const enableRemind = useCallback(() => {
    if (typeof window === "undefined" || !("Notification" in window)) {
      return;
    }
    void Notification.requestPermission().then((p) => {
      if (p === "granted") setRemindOn(true);
    });
  }, []);

  const list = useMemo(
    () => (trip ? filterList(trip, filter) : []),
    [trip, filter]
  );
  const groups = useMemo(() => byCategory(list), [list]);

  if (!trip) {
    return (
      <p className="p-6 soft-label">
        This trip is not in this device’s storage.{" "}
        <Link href="/" className="text-sky-400">
          Home
        </Link>
      </p>
    );
  }

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-6 p-4 pb-24">
      <header>
        <Link href="/" className="text-sm text-sky-400 hover:underline">
          ← All trips
        </Link>
        <h1 className="mt-2 text-2xl font-semibold text-white">{trip.name}</h1>
        <p className="text-sm soft-label">
          {labelForType(trip.template)} · {trip.startDate} → {trip.endDate}
        </p>
      </header>

      <VisaBlock tripId={tripId} />
      <ShareBlock tripId={tripId} />

      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <h2 className="text-sm font-medium uppercase soft-label">Checklist</h2>
        <div className="flex flex-wrap gap-1">
          {(
            [
              ["all", "All"],
              ["open", "Open"],
              ["done", "Done"],
              ["due_soon", "Due soon"],
            ] as const
          ).map(([k, lab]) => (
            <button
              key={k}
              type="button"
              onClick={() => setFilter(k)}
              className={
                filter === k
                  ? "rounded-lg bg-gradient-to-r from-sky-500/40 to-violet-500/40 px-2.5 py-1 text-sm text-sky-100 border border-sky-300/40"
                  : "rounded-lg border border-slate-500/60 bg-slate-900/30 px-2.5 py-1 text-sm text-slate-300 hover:border-sky-300/40"
              }
            >
              {lab}
            </button>
          ))}
        </div>
      </div>

      {canNotify ? (
        <div className="surface flex items-center justify-between gap-2 rounded-xl px-3 py-2 text-sm text-slate-300">
          <span>Reminders (when this tab is open, once per item per session)</span>
          {Notification.permission === "granted" && remindOn ? (
            <span className="text-emerald-400">On</span>
          ) : (
            <button
              type="button"
              onClick={enableRemind}
              className="text-sky-400 hover:underline"
            >
              Enable
            </button>
          )}
        </div>
      ) : null}

      {Array.from(groups.entries()).map(([cat, rows]) => (
        <div key={cat} className="space-y-2">
          <h3 className="text-xs font-semibold uppercase tracking-wide soft-label">
            {cat}
          </h3>
          <ul className="space-y-1">
            {rows.map((it) => (
              <li
                key={it.id}
                className="surface flex items-start gap-3 rounded-xl p-2.5"
              >
                <input
                  type="checkbox"
                  className="mt-1.5 h-4 w-4 accent-sky-500"
                  checked={it.done}
                  onChange={() =>
                    setItemDone(tripId, it.id, !it.done)
                  }
                />
                <div className="min-w-0 flex-1">
                  <p
                    className={
                      it.done ? "text-slate-500 line-through" : "text-slate-100"
                    }
                  >
                    {it.title}
                  </p>
                  {it.dueAt ? (
                    <p className="text-xs text-amber-200/90">Due {it.dueAt}</p>
                  ) : null}
                </div>
              </li>
            ))}
          </ul>
        </div>
      ))}

      {list.length === 0 ? (
        <p className="text-sm soft-label">Nothing in this filter.</p>
      ) : null}

      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!newLine.trim()) return;
          addItem(tripId, newLine, newCat);
          setNewLine("");
        }}
        className="surface space-y-2 rounded-2xl p-3"
      >
        <h3 className="text-sm font-medium text-slate-300">Add a line</h3>
        <div className="grid gap-2 sm:grid-cols-[1fr,auto]">
          <input
            className="surface w-full rounded-xl px-2 py-1.5 text-slate-100"
            value={newLine}
            onChange={(e) => setNewLine(e.target.value)}
            placeholder="e.g. Second spare charger"
          />
          <select
            className="surface w-full rounded-xl px-2 py-1.5 text-slate-100"
            value={newCat}
            onChange={(e) => setNewCat(e.target.value)}
          >
            {ITEM_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
        <button
          type="submit"
          className="btn-primary w-full rounded-lg py-1.5 text-sm sm:w-auto sm:px-4"
        >
          Add
        </button>
      </form>

      <button
        type="button"
        onClick={() => {
          if (confirm("Delete this trip on this device?")) {
            deleteTrip(tripId);
            router.push("/");
          }
        }}
        className="text-left text-sm text-rose-400/90 hover:underline"
      >
        Delete trip
      </button>
    </div>
  );
}

"use client";

import { COUNTRIES } from "@/lib/countries";
import { TRIP_TYPE_OPTIONS } from "@/lib/trip-constants";
import { useTripStore } from "@/lib/trip-store";
import type { TripTypeId } from "@/lib/types";
import { addDays, format } from "date-fns";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { DayPicker } from "react-day-picker";
import "react-day-picker/style.css";

function asIso(d: Date) {
  return d.toISOString().slice(0, 10);
}

function parseIsoDate(iso: string) {
  return new Date(`${iso}T12:00:00`);
}

function DatePickerField({
  label,
  value,
  min,
  onChange,
}: {
  label: string;
  value: string;
  min?: string;
  onChange: (nextIso: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);
  const selected = parseIsoDate(value);
  const pretty = format(selected, "EEE, MMM d, yyyy");

  useEffect(() => {
    function onDocClick(ev: MouseEvent) {
      if (!wrapRef.current) return;
      if (!wrapRef.current.contains(ev.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, []);

  return (
    <div className="relative" ref={wrapRef}>
      <span className="mb-1 block text-xs font-medium uppercase tracking-wide soft-label">
        {label}
      </span>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="surface flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-slate-100 hover:border-sky-300/40"
      >
        <span>{pretty}</span>
        <svg
          aria-hidden
          viewBox="0 0 24 24"
          className="h-4 w-4 text-sky-300"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
        >
          <rect x="3" y="5" width="18" height="16" rx="2" />
          <path d="M16 3v4M8 3v4M3 10h18" />
        </svg>
      </button>
      {open ? (
        <div className="surface absolute z-20 mt-2 rounded-2xl p-3">
          <DayPicker
            mode="single"
            selected={selected}
            defaultMonth={selected}
            fromDate={min ? parseIsoDate(min) : undefined}
            onSelect={(day) => {
              if (!day) return;
              onChange(asIso(day));
              setOpen(false);
            }}
            classNames={{
              month_caption:
                "mb-2 flex items-center justify-between text-sm text-slate-100",
              nav: "flex items-center gap-2",
              button_previous:
                "rounded-md border border-slate-600 px-2 py-1 text-slate-200 hover:border-sky-400",
              button_next:
                "rounded-md border border-slate-600 px-2 py-1 text-slate-200 hover:border-sky-400",
              weekdays: "text-xs text-slate-400",
              day: "text-sm text-slate-200",
              day_button:
                "h-9 w-9 rounded-lg hover:bg-slate-700/70 aria-selected:bg-sky-500 aria-selected:text-white",
              today: "text-cyan-300",
            }}
          />
        </div>
      ) : null}
    </div>
  );
}

export function NewTripForm() {
  const addTrip = useTripStore((s) => s.addTrip);
  const session = useTripStore((s) => s.session);
  const router = useRouter();
  const [name, setName] = useState("Summer break");
  const [template, setTemplate] = useState<TripTypeId>("beach");
  const [startDate, setStartDate] = useState(() => asIso(addDays(new Date(), 30)));
  const [endDate, setEndDate] = useState(() => asIso(addDays(new Date(), 37)));
  const [passport, setPassport] = useState("US");
  const [dest, setDest] = useState("TH");
  const [err, setErr] = useState("");
  const destinationList = useMemo(
    () => COUNTRIES.filter((c) => c.code !== passport),
    [passport]
  );

  function updateStart(nextStart: string) {
    setStartDate(nextStart);
    if (nextStart > endDate) {
      setEndDate(asIso(addDays(parseIsoDate(nextStart), 7)));
    }
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!session) {
      setErr("Sign in with your email first.");
      return;
    }
    if (!name.trim()) {
      setErr("Name your trip.");
      return;
    }
    if (endDate < startDate) {
      setErr("End date must be after start date.");
      return;
    }
    setErr("");
    const id = addTrip({
      name: name.trim(),
      template,
      startDate,
      endDate,
      passportCountry: passport,
      destinationCountry: dest,
    });
    router.push(`/trip/${id}`);
  }

  return (
    <form
      onSubmit={submit}
      className="surface mx-auto flex max-w-lg flex-col gap-4 rounded-3xl p-6"
    >
      <div>
        <Link
          href="/"
          className="text-sm text-sky-300 hover:underline"
        >
          ← All trips
        </Link>
        <h1 className="mt-2 text-3xl font-semibold text-white">Create a trip</h1>
        <p className="text-sm soft-label">
          We will build a checklist for a long (week+) trip, using your
          template and destination.
        </p>
      </div>

      <label className="block text-sm text-slate-200">
        Trip name
        <input
          className="surface mt-1 w-full rounded-xl px-3 py-2 text-slate-100"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
      </label>

      <label className="block text-sm text-slate-200">
        Trip type
        <select
          className="surface mt-1 w-full rounded-xl px-3 py-2 text-slate-100"
          value={template}
          onChange={(e) => setTemplate(e.target.value as TripTypeId)}
        >
          {TRIP_TYPE_OPTIONS.map((o) => (
            <option key={o.id} value={o.id}>
              {o.label} — {o.hint}
            </option>
          ))}
        </select>
      </label>

      <div className="grid gap-3 sm:grid-cols-2">
        <DatePickerField label="Start" value={startDate} onChange={updateStart} />
        <DatePickerField
          label="End"
          value={endDate}
          min={startDate}
          onChange={setEndDate}
        />
      </div>

      <label className="block text-sm text-slate-200">
        Passport (nationality)
        <select
          className="surface mt-1 w-full rounded-xl px-3 py-2 text-slate-100"
          value={passport}
          onChange={(e) => setPassport(e.target.value)}
        >
          {COUNTRIES.map((c) => (
            <option key={c.code} value={c.code}>
              {c.name}
            </option>
          ))}
        </select>
      </label>

      <label className="block text-sm text-slate-200">
        Destination
        <select
          className="surface mt-1 w-full rounded-xl px-3 py-2 text-slate-100"
          value={dest}
          onChange={(e) => setDest(e.target.value)}
        >
          {destinationList.map((c) => (
            <option key={c.code} value={c.code}>
              {c.name}
            </option>
          ))}
        </select>
      </label>

      {err ? <p className="text-sm text-amber-400">{err}</p> : null}

      <button
        type="submit"
        className="btn-primary rounded-xl py-3 font-medium hover:brightness-110"
      >
        Create checklist
      </button>
    </form>
  );
}

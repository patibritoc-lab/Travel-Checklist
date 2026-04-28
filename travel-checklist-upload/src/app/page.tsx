"use client";

import { EmailBar } from "@/components/email-bar";
import { RehydrationGate } from "@/components/rehydration-gate";
import { useTripStore } from "@/lib/trip-store";
import Link from "next/link";
import { useRouter } from "next/navigation";

function HomeContent() {
  const trips = useTripStore((s) => s.trips);
  const session = useTripStore((s) => s.session);
  const router = useRouter();

  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <div className="surface mb-8 rounded-3xl p-5">
        <p className="text-xs uppercase tracking-[0.18em] text-sky-300/90">
          Travel planner
        </p>
        <h1 className="mt-1 text-3xl font-semibold text-white">Trip Checklist</h1>
        <p className="mt-2 soft-label">
          Pre-trip planning: templates, document deadlines, visa hints, and
          shareable lists (works offline for your saved trips after the first
          visit).
        </p>
        <div className="mt-4">
          <EmailBar />
        </div>
      </div>

      {session ? (
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-sm font-medium uppercase soft-label">Your trips</h2>
          <Link
            href="/trip/new"
            className="btn-primary rounded-xl px-4 py-2 text-sm font-medium hover:brightness-110"
          >
            New trip
          </Link>
        </div>
      ) : (
        <p className="mb-4 text-sm text-amber-200/95">
          Sign in with your email to create and open trips.
        </p>
      )}

      {session && trips.length === 0 ? (
        <p className="text-slate-500">No trips yet. Create your first one.</p>
      ) : null}

      {session && trips.length > 0 ? (
        <ul className="space-y-2">
          {trips.map((t) => (
            <li key={t.id}>
              <button
                type="button"
                onClick={() => router.push(`/trip/${t.id}`)}
                className="surface w-full rounded-2xl p-4 text-left hover:border-sky-400/40"
              >
                <p className="font-medium text-slate-100">{t.name}</p>
                <p className="text-xs soft-label">
                  {t.startDate} → {t.endDate}
                </p>
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

export default function Home() {
  return (
    <RehydrationGate>
      <HomeContent />
    </RehydrationGate>
  );
}

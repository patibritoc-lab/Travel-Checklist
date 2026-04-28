"use client";

import { getSupabaseBrowser, hasSupabaseBrowserEnv } from "@/lib/supabase-browser";
import { useTripStore } from "@/lib/trip-store";
import { FormEvent, useState } from "react";

export function EmailBar() {
  const session = useTripStore((s) => s.session);
  const setSession = useTripStore((s) => s.setSession);
  const [email, setEmail] = useState("");
  const [info, setInfo] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const hasCloud = hasSupabaseBrowserEnv();

  if (session) {
    return (
      <div className="flex items-center justify-between gap-2 text-sm">
        <span className="truncate text-slate-200">{session.email}</span>
        <button
          type="button"
          onClick={() => {
            const supabase = getSupabaseBrowser();
            if (!supabase) {
              setSession(null);
              return;
            }
            void supabase.auth.signOut().then(() => setSession(null));
          }}
          className="shrink-0 text-sky-300 hover:underline"
        >
          Sign out
        </button>
      </div>
    );
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!email.trim() || !email.includes("@")) return;
    setBusy(true);
    setErr("");
    setInfo("");
    const supabase = getSupabaseBrowser();
    if (!supabase) {
      setErr(
        "Supabase is not configured yet. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY."
      );
      setBusy(false);
      return;
    }
    const redirectTo =
      typeof window !== "undefined" ? window.location.origin : undefined;
    void supabase.auth
      .signInWithOtp({
        email: email.trim().toLowerCase(),
        options: { emailRedirectTo: redirectTo },
      })
      .then(({ error }) => {
        if (error) {
          setErr(error.message);
        } else {
          setInfo("Check your email for the login link.");
        }
      })
      .finally(() => setBusy(false));
  }

  return (
    <form
      onSubmit={onSubmit}
      className="flex flex-col gap-2 sm:flex-row sm:items-end"
    >
      <div className="min-w-0 flex-1">
        <label className="text-xs soft-label">Sign in (email)</label>
        <input
          className="surface mt-1 w-full rounded-xl px-3 py-2 text-slate-100 outline-none focus:border-sky-500"
          type="email"
          placeholder="you@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
      </div>
      <button
        type="submit"
        disabled={busy || !hasCloud}
        className="btn-primary rounded-xl px-4 py-2 text-sm font-medium hover:brightness-110 disabled:opacity-50"
      >
        {busy ? "Sending..." : "Continue"}
      </button>
      {info ? <p className="text-xs text-emerald-300">{info}</p> : null}
      {err ? <p className="text-xs text-amber-300">{err}</p> : null}
      {!hasCloud ? (
        <p className="text-xs text-amber-300">
          Cloud login is disabled until Supabase env vars are set.
        </p>
      ) : null}
    </form>
  );
}

"use client";

import { useTripStore } from "@/lib/trip-store";
import { FormEvent, useState } from "react";

export function EmailBar() {
  const session = useTripStore((s) => s.session);
  const signIn = useTripStore((s) => s.signIn);
  const signOut = useTripStore((s) => s.signOut);
  const [email, setEmail] = useState("");

  if (session) {
    return (
      <div className="flex items-center justify-between gap-2 text-sm">
        <span className="truncate text-slate-200">{session.email}</span>
        <button
          type="button"
          onClick={() => signOut()}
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
    signIn(email.trim());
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
        className="btn-primary rounded-xl px-4 py-2 text-sm font-medium hover:brightness-110"
      >
        Continue
      </button>
    </form>
  );
}

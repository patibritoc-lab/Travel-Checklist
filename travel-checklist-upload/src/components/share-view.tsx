"use client";

import type { ChecklistItem, ShareRole } from "@/lib/types";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";

type Load = {
  shareId: string;
  tripName: string;
  items: ChecklistItem[];
  role: ShareRole;
  updatedAt: number;
};

export function ShareView({ id }: { id: string }) {
  const sp = useSearchParams();
  const token = sp.get("t") ?? "";
  const [data, setData] = useState<Load | null>(null);
  const [err, setErr] = useState("");

  const load = useCallback(async () => {
    if (!token) {
      setErr("This link is missing a token. Use the full link your partner sent.");
      return;
    }
    setErr("");
    const r = await fetch(`/api/shares/${id}?t=${encodeURIComponent(token)}`);
    if (!r.ok) {
      setErr("Could not load this list (check link or create a new share).");
      return;
    }
    setData((await r.json()) as Load);
  }, [id, token]);

  useEffect(() => {
    void load();
  }, [load]);

  const groups = useMemo(() => {
    if (!data) return new Map<string, ChecklistItem[]>();
    const m = new Map<string, ChecklistItem[]>();
    for (const it of data.items) {
      const a = m.get(it.category) ?? [];
      a.push(it);
      m.set(it.category, a);
    }
    return m;
  }, [data]);

  const toggle = async (item: ChecklistItem) => {
    if (!data || data.role !== "editor") return;
    const now = Date.now();
    const next = data.items.map((i) =>
      i.id === item.id
        ? { ...i, done: !i.done, updatedAt: now }
        : { ...i }
    );
    const r = await fetch(`/api/shares/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token, items: next, tripName: data.tripName }),
    });
    if (!r.ok) {
      setErr("Update failed; try again.");
      return;
    }
    setData({ ...data, items: next, updatedAt: Date.now() });
  };

  if (err) {
    return (
      <div className="p-6 text-center text-amber-300">
        <p>{err}</p>
        <Link href="/" className="mt-4 inline-block text-sky-400">
          Home
        </Link>
      </div>
    );
  }

  if (!data) {
    return <p className="p-6 text-slate-500">Loading…</p>;
  }

  return (
    <div className="mx-auto max-w-2xl p-4">
      <div className="mb-4 flex items-center justify-between gap-2">
        <h1 className="text-xl font-semibold text-white">{data.tripName}</h1>
        <span
          className={
            data.role === "editor"
              ? "rounded bg-emerald-600/30 px-2 py-0.5 text-xs text-emerald-200"
              : "rounded bg-slate-600/40 px-2 py-0.5 text-xs text-slate-200"
          }
        >
          {data.role === "editor" ? "Can edit" : "View only"}
        </span>
      </div>
      <p className="mb-4 text-sm text-slate-500">
        Open this page on the same site where the list was created. Editor
        changes sync to the host’s trip when they pull updates.
      </p>
      <ul className="space-y-6">
        {Array.from(groups.entries()).map(([cat, rows]) => (
          <li key={cat}>
            <h2 className="text-xs font-semibold uppercase text-slate-500">
              {cat}
            </h2>
            <ul className="mt-2 space-y-1">
              {rows.map((it) => (
                <li
                  key={it.id}
                  className="flex items-start gap-3 rounded-lg border border-slate-800/60 bg-slate-950/30 p-2"
                >
                  <input
                    type="checkbox"
                    className="mt-1.5 h-4 w-4"
                    checked={it.done}
                    disabled={data.role !== "editor"}
                    onChange={() => void toggle(it)}
                  />
                  <div>
                    <p
                      className={
                        it.done ? "text-slate-500 line-through" : "text-slate-200"
                      }
                    >
                      {it.title}
                    </p>
                    {it.dueAt ? (
                      <p className="text-xs text-amber-200/80">Due {it.dueAt}</p>
                    ) : null}
                  </div>
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ul>
    </div>
  );
}

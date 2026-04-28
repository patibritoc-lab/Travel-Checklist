"use client";

import { useTripStore } from "@/lib/trip-store";
import { useCallback, useState } from "react";

function absUrl(path: string) {
  if (typeof window === "undefined") return path;
  return `${window.location.origin}${path}`;
}

export function ShareBlock({ tripId }: { tripId: string }) {
  const trip = useTripStore((s) => s.trips.find((t) => t.id === tripId));
  const setShareInfo = useTripStore((s) => s.setShareInfo);
  const [copyState, setCopyState] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  const create = useCallback(async () => {
    if (!trip) return;
    setBusy(true);
    setErr("");
    try {
      const r = await fetch("/api/shares", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tripName: trip.name,
          items: trip.items,
        }),
      });
      if (!r.ok) {
        const t = (await r.json().catch(() => ({}))) as { error?: string };
        setErr(t.error ?? "Create failed");
        return;
      }
      const j = (await r.json()) as {
        shareId: string;
        viewerToken: string;
        editorToken: string;
      };
      setShareInfo(tripId, {
        shareId: j.shareId,
        viewerToken: j.viewerToken,
        editorToken: j.editorToken,
      });
    } catch {
      setErr("Network error (share needs the server, e.g. npm run dev on this device)");
    } finally {
      setBusy(false);
    }
  }, [trip, tripId, setShareInfo]);

  async function copyText(label: string, text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopyState(label);
      setTimeout(() => setCopyState(null), 2000);
    } catch {
      setErr("Could not copy—copy manually");
    }
  }

  if (!trip) return null;

  const viewerPath = trip.shareId
    ? `/share/${trip.shareId}?t=${encodeURIComponent(trip.viewerToken ?? "")}`
    : null;
  const editorPath = trip.shareId
    ? `/share/${trip.shareId}?t=${encodeURIComponent(trip.editorToken ?? "")}`
    : null;
  const viewerUrl = viewerPath ? absUrl(viewerPath) : null;
  const editorUrl = editorPath ? absUrl(editorPath) : null;

  return (
    <section className="surface rounded-2xl p-4">
      <h2 className="text-sm font-medium uppercase tracking-wide soft-label">
        Share
      </h2>
      <p className="mt-1 text-sm soft-label">
        <strong>Viewer</strong> can only see. <strong>Editor</strong> can check
        things off the same list (last updated wins for each item when you sync).
      </p>
      {err ? <p className="mt-2 text-sm text-amber-400">{err}</p> : null}
      {!trip.shareId ? (
        <button
          type="button"
          disabled={busy}
          onClick={() => void create()}
          className="btn-primary mt-3 rounded-lg px-3 py-2 text-sm disabled:opacity-50"
        >
          {busy ? "Creating…" : "Create share links"}
        </button>
      ) : (
        <div className="mt-3 space-y-2">
          <p className="text-xs soft-label">Copy and send to your travel partner.</p>
          {viewerUrl ? (
            <div className="flex flex-col gap-1 sm:flex-row sm:items-center">
              <span className="text-xs soft-label">View only</span>
              <button
                type="button"
                onClick={() => void copyText("viewer", viewerUrl)}
                className="text-left text-sm text-sky-300 hover:underline break-all"
              >
                {copyState === "viewer" ? "Copied!" : viewerUrl}
              </button>
            </div>
          ) : null}
          {editorUrl ? (
            <div className="flex flex-col gap-1 sm:flex-row sm:items-center">
              <span className="text-xs soft-label">Can edit</span>
              <button
                type="button"
                onClick={() => void copyText("editor", editorUrl)}
                className="text-left text-sm text-sky-300 hover:underline break-all"
              >
                {copyState === "editor" ? "Copied!" : editorUrl}
              </button>
            </div>
          ) : null}
        </div>
      )}
    </section>
  );
}

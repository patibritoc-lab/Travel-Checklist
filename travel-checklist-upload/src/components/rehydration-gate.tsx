"use client";

import { useRehydrated } from "@/hooks/use-rehydrated";
import type { ReactNode } from "react";

export function RehydrationGate({ children }: { children: ReactNode }) {
  const ok = useRehydrated();
  if (!ok) {
    return (
      <div className="min-h-dvh flex items-center justify-center px-4">
        <p className="text-slate-400">Loading your lists…</p>
      </div>
    );
  }
  return <>{children}</>;
}

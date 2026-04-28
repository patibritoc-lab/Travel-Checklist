"use client";

import { useEffect, useState } from "react";
import { useTripStore } from "@/lib/trip-store";

export function useRehydrated() {
  const [ok, setOk] = useState(false);

  useEffect(() => {
    if (useTripStore.persist.hasHydrated()) {
      setOk(true);
      return;
    }
    return useTripStore.persist.onFinishHydration(() => {
      setOk(true);
    });
  }, []);

  return ok;
}

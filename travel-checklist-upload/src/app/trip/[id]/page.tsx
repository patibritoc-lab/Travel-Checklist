"use client";

import { RehydrationGate } from "@/components/rehydration-gate";
import { TripChecklist } from "@/components/trip-checklist";
import { useParams } from "next/navigation";

export default function TripPage() {
  const params = useParams();
  const id = typeof params.id === "string" ? params.id : "";

  return (
    <RehydrationGate>
      <div className="min-h-dvh">
        {id ? <TripChecklist tripId={id} /> : <p className="p-4">Invalid trip</p>}
      </div>
    </RehydrationGate>
  );
}

"use client";

import { NewTripForm } from "@/components/new-trip-form";
import { RehydrationGate } from "@/components/rehydration-gate";

export default function NewTripPage() {
  return (
    <RehydrationGate>
      <div className="min-h-dvh py-8">
        <NewTripForm />
      </div>
    </RehydrationGate>
  );
}

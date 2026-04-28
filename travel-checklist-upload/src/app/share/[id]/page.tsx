import { ShareView } from "@/components/share-view";
import { Suspense } from "react";

export default function SharePage({ params }: { params: { id: string } }) {
  return (
    <div className="min-h-dvh">
      <Suspense
        fallback={
          <p className="p-6 text-slate-500">Loading shared list…</p>
        }
      >
        <ShareView id={params.id} />
      </Suspense>
    </div>
  );
}

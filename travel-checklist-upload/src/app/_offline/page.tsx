import Link from "next/link";

export default function OfflinePage() {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-4 p-6 text-center">
      <h1 className="text-xl font-semibold">You are offline</h1>
      <p className="text-slate-500">
        Checklists you have already opened may still be available from cache.
      </p>
      <Link href="/" className="text-sky-400">
        Home
      </Link>
    </div>
  );
}

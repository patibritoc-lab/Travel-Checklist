import { NextRequest, NextResponse } from "next/server";
import { putShareBodySchema } from "@/lib/share-dto";
import { readShare, roleForToken, writeShare } from "@/lib/share-storage";

export const runtime = "nodejs";

type Ctx = { params: { id: string } };

export async function GET(_req: NextRequest, { params }: Ctx) {
  const id = params.id;
  const token = _req.nextUrl.searchParams.get("t");
  if (!token) {
    return NextResponse.json({ error: "Missing token" }, { status: 400 });
  }
  const share = await readShare(id);
  if (!share) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  const role = roleForToken(share, token);
  if (!role) {
    return NextResponse.json({ error: "Invalid token" }, { status: 403 });
  }
  return NextResponse.json({
    shareId: share.id,
    tripName: share.tripName,
    items: share.items,
    role,
    updatedAt: share.updatedAt,
  });
}

export async function PUT(req: NextRequest, { params }: Ctx) {
  const id = params.id;
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
  const parsed = putShareBodySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", details: parsed.error.flatten() },
      { status: 400 }
    );
  }
  const share = await readShare(id);
  if (!share) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  if (parsed.data.token !== share.editorToken) {
    return NextResponse.json(
      { error: "Editor token required" },
      { status: 403 }
    );
  }
  const next: typeof share = {
    ...share,
    items: parsed.data.items as typeof share.items,
    tripName: parsed.data.tripName ?? share.tripName,
    updatedAt: Date.now(),
  };
  await writeShare(next);
  return NextResponse.json({ ok: true, updatedAt: next.updatedAt });
}

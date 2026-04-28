import { NextRequest, NextResponse } from "next/server";
import { putShareBodySchema } from "@/lib/share-dto";
import { getSupabaseService } from "@/lib/supabase-server";
import {
  readShare,
  roleForToken,
  writeShare,
  type StoredShare,
} from "@/lib/share-storage";

export const runtime = "nodejs";

type Ctx = { params: { id: string } };

function fromDbRow(data: Record<string, unknown>): StoredShare {
  return {
    id: String(data.id),
    tripName: String(data.trip_name),
    items: ((data.items as StoredShare["items"]) ?? []) as StoredShare["items"],
    viewerToken: String(data.viewer_token),
    editorToken: String(data.editor_token),
    createdAt: Date.parse(String(data.created_at)) || Date.now(),
    updatedAt: Date.parse(String(data.updated_at)) || Date.now(),
  };
}

export async function GET(_req: NextRequest, { params }: Ctx) {
  const id = params.id;
  const token = _req.nextUrl.searchParams.get("t");
  if (!token) {
    return NextResponse.json({ error: "Missing token" }, { status: 400 });
  }
  const sb = getSupabaseService();
  let share: StoredShare | null = null;
  if (sb) {
    const { data } = await sb.from("shares").select("*").eq("id", id).maybeSingle();
    if (data) {
      share = fromDbRow(data as Record<string, unknown>);
    }
  } else {
    share = await readShare(id);
  }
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
  const sb = getSupabaseService();
  let share: StoredShare | null = null;
  if (sb) {
    const { data } = await sb.from("shares").select("*").eq("id", id).maybeSingle();
    if (data) {
      share = fromDbRow(data as Record<string, unknown>);
    }
  } else {
    share = await readShare(id);
  }
  if (!share) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  if (parsed.data.token !== share.editorToken) {
    return NextResponse.json(
      { error: "Editor token required" },
      { status: 403 }
    );
  }
  const next: StoredShare = {
    ...share,
    items: parsed.data.items as StoredShare["items"],
    tripName: parsed.data.tripName ?? share.tripName,
    updatedAt: Date.now(),
  };
  if (sb) {
    const { error } = await sb
      .from("shares")
      .update({
        trip_name: next.tripName,
        items: next.items,
        updated_at: new Date(next.updatedAt).toISOString(),
      })
      .eq("id", id);
    if (error) {
      return NextResponse.json(
        { error: `Share DB update failed: ${error.message}` },
        { status: 500 }
      );
    }
  } else {
    await writeShare(next);
  }
  return NextResponse.json({ ok: true, updatedAt: next.updatedAt });
}

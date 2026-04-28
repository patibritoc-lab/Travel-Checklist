import { NextRequest, NextResponse } from "next/server";
import { createShareBodySchema } from "@/lib/share-dto";
import { getSupabaseService } from "@/lib/supabase-server";
import {
  newShareId,
  newShareTokens,
  writeShare,
  type StoredShare,
} from "@/lib/share-storage";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
  const parsed = createShareBodySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", details: parsed.error.flatten() },
      { status: 400 }
    );
  }
  const t = now();
  const id = newShareId();
  const toks = newShareTokens();
  const data: StoredShare = {
    id,
    tripName: parsed.data.tripName,
    items: parsed.data.items as StoredShare["items"],
    viewerToken: toks.viewerToken,
    editorToken: toks.editorToken,
    createdAt: t,
    updatedAt: t,
  };
  const sb = getSupabaseService();
  if (sb) {
    const { error } = await sb.from("shares").insert({
      id: data.id,
      trip_name: data.tripName,
      items: data.items,
      viewer_token: data.viewerToken,
      editor_token: data.editorToken,
      created_at: new Date(data.createdAt).toISOString(),
      updated_at: new Date(data.updatedAt).toISOString(),
    });
    if (error) {
      return NextResponse.json(
        { error: `Share DB insert failed: ${error.message}` },
        { status: 500 }
      );
    }
  } else {
    // fallback for local dev without service role key
    await writeShare(data);
  }
  return NextResponse.json({
    shareId: id,
    viewerToken: data.viewerToken,
    editorToken: data.editorToken,
  });
}

function now() {
  return Date.now();
}

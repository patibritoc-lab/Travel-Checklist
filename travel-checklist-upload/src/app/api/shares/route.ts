import { NextRequest, NextResponse } from "next/server";
import { createShareBodySchema } from "@/lib/share-dto";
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
  await writeShare(data);
  return NextResponse.json({
    shareId: id,
    viewerToken: data.viewerToken,
    editorToken: data.editorToken,
  });
}

function now() {
  return Date.now();
}

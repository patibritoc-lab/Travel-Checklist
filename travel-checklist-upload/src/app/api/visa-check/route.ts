import { NextRequest, NextResponse } from "next/server";
import {
  getStaticRule,
  kindLabel,
  suggestedApplyBy,
  VISA_DISCLAIMER,
  type EntryKind,
} from "@/lib/visa-rules";

export const runtime = "nodejs";

function mapRapidToKind(data: unknown): EntryKind {
  if (!data || typeof data !== "object") return "unknown";
  const o = data as Record<string, unknown>;
  const name = String(
    o.primary_rule && typeof o.primary_rule === "object"
      ? (o.primary_rule as { name?: string }).name
      : o.visa || o.status || ""
  ).toLowerCase();
  if (!name) return "unknown";
  if (name.includes("e-") && name.includes("ta")) return "eta";
  if (name.includes("evisa") || name.includes("e-visa")) return "evisa";
  if (name.includes("on arrival") || name.includes("voa")) return "voa";
  if (name.includes("free") && name.includes("visa")) return "visa_free";
  if (name.includes("not required") || name.includes("no visa")) {
    return "visa_free";
  }
  if (name.includes("required") && !name.includes("not")) {
    return "visa_required";
  }
  return "unknown";
}

export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;
  const passport = (sp.get("passport") ?? "US").toUpperCase();
  const dest = (sp.get("dest") ?? "TH").toUpperCase();
  const start = sp.get("start") ?? new Date().toISOString().slice(0, 10);
  const tripStart = new Date(start);
  if (Number.isNaN(tripStart.getTime())) {
    return NextResponse.json(
      { error: "Invalid start date" },
      { status: 400 }
    );
  }

  let source: "rapidapi" | "static" = "static";
  const staticKind = getStaticRule(passport, dest);
  let kind: EntryKind = staticKind;
  const key = process.env.RAPIDAPI_KEY;
  if (key) {
    try {
      const r = await fetch(
        "https://visa-requirement.p.rapidapi.com/v2/visa/check",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-rapidapi-key": key,
            "x-rapidapi-host": "visa-requirement.p.rapidapi.com",
          },
          body: JSON.stringify({ passport, destination: dest }),
        }
      );
      if (r.ok) {
        const fromApi = mapRapidToKind((await r.json()) as unknown);
        if (fromApi !== "unknown") {
          kind = fromApi;
          source = "rapidapi";
        }
      }
    } catch {
      // keep static
    }
  }

  const { applyBy, needsPreTripApplication } = suggestedApplyBy(
    kind,
    tripStart
  );

  return NextResponse.json({
    passport,
    dest,
    kind,
    label: kindLabel(kind),
    applyBy,
    needsPreTripApplication,
    applyBufferDays: kind === "visa_free" ? 0 : undefined,
    source,
    disclaimer: VISA_DISCLAIMER,
  });
}

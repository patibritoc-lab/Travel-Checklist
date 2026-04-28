import { subDays } from "date-fns";

/**
 * Simplified tourist entry rules. Not legal advice.
 * Key: `${passportAlpha2}>${destAlpha2}`
 */
export type EntryKind =
  | "visa_free"
  | "eta"
  | "evisa"
  | "voa"
  | "visa_required"
  | "unknown";

const APPLY_DAYS: Record<EntryKind, number> = {
  visa_free: 0,
  voa: 2,
  eta: 7,
  evisa: 14,
  visa_required: 45,
  unknown: 21,
};

export const VISA_DISCLAIMER =
  "This is an indication only. Immigration rules change—confirm on official government and embassy sites before you travel.";

const ENTRIES: [string, EntryKind][] = [
  ["US>CA", "eta"],
  ["US>GB", "eta"],
  ["US>IE", "eta"],
  ["US>AU", "eta"],
  ["US>NZ", "eta"],
  ["US>TH", "visa_free"],
  ["US>DE", "visa_free"],
  ["US>FR", "visa_free"],
  ["US>IT", "visa_free"],
  ["US>ES", "visa_free"],
  ["US>PT", "visa_free"],
  ["US>GR", "visa_free"],
  ["US>IS", "visa_free"],
  ["US>CH", "visa_free"],
  ["US>AT", "visa_free"],
  ["US>SE", "visa_free"],
  ["US>NO", "visa_free"],
  ["US>BE", "visa_free"],
  ["US>NL", "visa_free"],
  ["US>PL", "visa_free"],
  ["US>CZ", "visa_free"],
  ["US>DK", "visa_free"],
  ["US>FI", "visa_free"],
  ["US>EE", "visa_free"],
  ["US>SI", "visa_free"],
  ["US>SK", "visa_free"],
  ["US>HR", "visa_free"],
  ["US>LT", "visa_free"],
  ["US>LV", "visa_free"],
  ["US>LU", "visa_free"],
  ["US>MC", "visa_free"],
  ["US>AD", "visa_free"],
  ["US>MT", "visa_free"],
  ["US>ME", "visa_free"],
  ["US>AL", "visa_free"],
  ["US>RO", "visa_free"],
  ["US>JP", "visa_free"],
  ["US>KR", "visa_free"],
  ["US>SG", "visa_free"],
  ["US>MY", "visa_free"],
  ["US>BR", "evisa"],
  ["US>AR", "visa_free"],
  ["US>CL", "visa_free"],
  ["US>PE", "visa_free"],
  ["US>EC", "visa_free"],
  ["US>BO", "visa_free"],
  ["US>CO", "visa_free"],
  ["US>PA", "visa_free"],
  ["US>CR", "visa_free"],
  ["US>DO", "visa_free"],
  ["US>PR", "visa_free"],
  ["US>MX", "visa_free"],
  ["US>IN", "evisa"],
  ["US>TR", "evisa"],
  ["US>EG", "evisa"],
  ["US>VN", "evisa"],
  ["US>ID", "evisa"],
  ["US>PH", "visa_free"],
  ["US>CN", "visa_required"],
  ["US>RU", "visa_required"],
  ["GB>US", "eta"],
  ["GB>CA", "eta"],
  ["GB>JP", "visa_free"],
  ["DE>US", "eta"],
  ["IN>US", "visa_free"],
  ["IN>TH", "visa_free"],
  ["IN>ID", "visa_free"],
  ["IN>CH", "visa_free"],
];

const STATIC = new Map(ENTRIES);

export function getStaticRule(
  passport: string,
  destination: string,
): EntryKind {
  if (passport === destination) return "unknown";
  return STATIC.get(`${passport.toUpperCase()}>${destination.toUpperCase()}`) ?? "unknown";
}

export function applyByOffsetDays(kind: EntryKind) {
  return APPLY_DAYS[kind];
}

export function suggestedApplyBy(
  kind: EntryKind,
  tripStart: Date,
): { applyBy: string | null; needsPreTripApplication: boolean } {
  if (kind === "visa_free") {
    return { applyBy: null, needsPreTripApplication: false };
  }
  const days = APPLY_DAYS[kind];
  const t = subDays(tripStart, days);
  return { applyBy: t.toISOString().slice(0, 10), needsPreTripApplication: true };
}

export function kindLabel(kind: EntryKind) {
  switch (kind) {
    case "visa_free":
      return "Visa not required for many short tourist visits";
    case "eta":
      return "Electronic travel authorization (eTA or similar) may be required before travel";
    case "evisa":
      return "eVisa often required; apply before departure";
    case "voa":
      return "Visa on arrival may be possible; verify current port-of-entry rules";
    case "visa_required":
      return "Embassy or consular visa may be required before you travel";
    case "unknown":
    default:
      return "We could not classify this pair—use official sources";
  }
}

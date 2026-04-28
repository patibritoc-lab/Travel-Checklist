import { subDays } from "date-fns";
import { nanoid } from "nanoid";
import type { ChecklistItem, TripTypeId } from "./types";
import { nameFor } from "./countries";

const now = () => Date.now();

function item(
  title: string,
  category: string,
  dueAt?: string,
  id = nanoid(),
): ChecklistItem {
  return { id, title, category, done: false, dueAt, updatedAt: now() };
}

const baseEveryTrip = (destName: string): ChecklistItem[] => [
  item("Passport / ID (valid 6+ months for many routes)", "Documents", undefined, "doc-passport"),
  item("Copy or scan of important documents (cloud + offline)", "Documents", undefined, "doc-copies"),
  item("Confirm visa / entry requirements for your nationality", "Documents", undefined, "doc-visa"),
  item("Travel health insurance (destination + activities)", "Documents", undefined, "doc-insurance"),
  item("Credit/debit cards + a little local cash or withdrawal plan", "Money", undefined, "mny-cards"),
  item("Notify your bank of travel (if needed)", "Money", undefined, "mny-bank"),
  item("Packing list saved offline in this app", "Documents", undefined, "doc-offline"),
  item(`Research plug types for ${destName} — add adapter if different from home`, "Electronics", undefined, "el-adapter"),
  item("Chargers, battery pack, and cables in one pouch", "Electronics", undefined, "el-charge"),
  item("Phone / laptop backups & lock screen (loss/theft)", "Electronics", undefined, "el-backup"),
  item("Pets, plants, thermostats, and someone with a spare key", "Home", undefined, "home-keys"),
  item("Hold mail or trusted neighbor (long trips)", "Home", undefined, "home-mail"),
  item("Copy of prescriptions; travel-sized toiletries", "Health", undefined, "hlt-meds"),
];

const byTemplate: Record<TripTypeId, () => ChecklistItem[]> = {
  beach: () => [
    item("Sunscreen (reef-safe where required) & lip balm with SPF", "Clothing", undefined, "b-sun"),
    item("Sunglasses & wide-brim hat", "Clothing", undefined, "b-glass"),
    item("Swimwear & cover-up", "Clothing", undefined, "b-swim"),
    item("Sandals / water shoes (rocks / coral)", "Clothing", undefined, "b-shoe"),
    item("Dry bag for phone & valuables on the water", "Trip-specific", undefined, "b-dry"),
  ],
  snow: () => [
    item("Thermal base layers & waterproof shell", "Clothing", undefined, "s-layer"),
    item("Insulated boots, gloves, beanie, neck warmer", "Clothing", undefined, "s-gear"),
    item("Goggles (high altitude / bright snow)", "Clothing", undefined, "s-sun"),
    item("Lip balm & high-SPF (snow reflects UV)", "Clothing", undefined, "s-spf"),
  ],
  camping: () => [
    item("Tent / sleep system (or confirm rental)", "Trip-specific", undefined, "c-tent"),
    item("Headlamp, spare batteries", "Electronics", undefined, "c-light"),
    item("Water filter or purification plan", "Health", undefined, "c-water"),
    item("Multi-tool / repair tape / spare cord", "Trip-specific", undefined, "c-tool"),
    item("Insect protection & tick checks in wooded areas", "Health", undefined, "c-bug"),
  ],
  city: () => [
    item("Light day pack & umbrella / packable layer", "Clothing", undefined, "ci-day"),
    item("Reusable water bottle in bag-friendly places", "Trip-specific", undefined, "ci-bottle"),
  ],
  business: () => [
    item("Dongles / presentation backup on USB and cloud", "Electronics", undefined, "bi-dongle"),
    item("Outfits for meetings; wrinkle plan", "Clothing", undefined, "bi-suit"),
    item("Business cards / LinkedIn QR if you use them", "Documents", undefined, "bi-card"),
  ],
  road_trip: () => [
    item("Driver license, registration, insurance, roadside plan", "Documents", undefined, "r-doc"),
    item("Car phone mount & dual USB / 12V charger", "Electronics", undefined, "r-car"),
    item("Spare water, snacks, and trash bags", "Trip-specific", undefined, "r-snack"),
  ],
  long_haul: () => [
    item("Neck pillow, ear plugs, eye mask, compression socks (if you use them)", "Clothing", undefined, "l-sleep"),
    item("Refillable bottle (empty through security) & hydration on flight", "Health", undefined, "l-water"),
  ],
};

export function buildChecklistForTrip(
  template: TripTypeId,
  _passport: string,
  destCode: string,
  tripStart: string
): ChecklistItem[] {
  const destName = nameFor(destCode);
  const base = baseEveryTrip(destName);

  const tItems = (byTemplate[template] ?? (() => [] as ChecklistItem[]))();
  // Avoid exact duplicate titles (same id prefix)
  const withFlightBuffer = (() => {
    const s = new Date(tripStart);
    if (Number.isNaN(s.getTime())) return base;
    const d = subDays(s, 21).toISOString().slice(0, 10);
    return base.map((i) =>
      i.id === "doc-visa" ? { ...i, dueAt: d } : { ...i }
    );
  })();
  return [...withFlightBuffer, ...tItems];
}

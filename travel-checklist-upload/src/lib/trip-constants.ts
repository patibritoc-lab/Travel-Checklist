import type { TripTypeId } from "./types";

export const TRIP_TYPE_OPTIONS: { id: TripTypeId; label: string; hint: string }[] = [
  { id: "beach", label: "Beach & sun", hint: "Swim gear, sun protection" },
  { id: "snow", label: "Snow & cold", hint: "Layers, boots, winter sun" },
  { id: "camping", label: "Camping", hint: "Outdoor sleep & water" },
  { id: "city", label: "City break", hint: "Day pack, light layers" },
  { id: "business", label: "Business", hint: "Work kit & connectivity" },
  { id: "road_trip", label: "Road trip", hint: "Car, chargers, road snacks" },
  { id: "long_haul", label: "Long-haul flight", hint: "Comfort in the air" },
];

export const ITEM_CATEGORIES = [
  "Documents",
  "Money",
  "Home",
  "Health",
  "Electronics",
  "Clothing",
  "Trip-specific",
] as const;

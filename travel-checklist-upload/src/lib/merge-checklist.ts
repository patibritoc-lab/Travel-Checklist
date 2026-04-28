import type { ChecklistItem } from "./types";

export function mergeChecklistItems(
  a: ChecklistItem[],
  b: ChecklistItem[],
): ChecklistItem[] {
  const byId = new Map<string, ChecklistItem>();
  for (const x of a) {
    byId.set(x.id, { ...x });
  }
  for (const y of b) {
    const cur = byId.get(y.id);
    if (!cur || y.updatedAt > cur.updatedAt) {
      byId.set(y.id, { ...y });
    }
  }
  const order: string[] = [];
  for (const x of a) {
    if (!order.includes(x.id)) order.push(x.id);
  }
  for (const y of b) {
    if (!order.includes(y.id)) order.push(y.id);
  }
  return order.map((id) => byId.get(id)!).filter(Boolean);
}

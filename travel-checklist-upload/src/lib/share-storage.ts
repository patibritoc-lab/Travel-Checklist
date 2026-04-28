import fs from "fs/promises";
import path from "path";
import { customAlphabet } from "nanoid";
import type { ChecklistItem } from "./types";

const idAlphabet = customAlphabet("0123456789abcdef", 20);
const tokenAlphabet = customAlphabet("0123456789abcdefghijklmnopqrstuvwxyz", 32);

export type StoredShare = {
  id: string;
  tripName: string;
  items: ChecklistItem[];
  viewerToken: string;
  editorToken: string;
  createdAt: number;
  updatedAt: number;
};

export async function shareDir() {
  const d = path.join(process.cwd(), ".data", "shares");
  await fs.mkdir(d, { recursive: true });
  return d;
}

export function newShareId() {
  return idAlphabet();
}

export function newShareTokens() {
  return { viewerToken: tokenAlphabet(), editorToken: tokenAlphabet() };
}

export async function readShare(id: string): Promise<StoredShare | null> {
  if (!/^[0-9a-f]{20}$/.test(id)) return null;
  const dir = await shareDir();
  const fp = path.join(dir, `${id}.json`);
  try {
    const raw = await fs.readFile(fp, "utf8");
    return JSON.parse(raw) as StoredShare;
  } catch {
    return null;
  }
}

export async function writeShare(data: StoredShare) {
  const dir = await shareDir();
  const fp = path.join(dir, `${data.id}.json`);
  await fs.writeFile(fp, JSON.stringify(data, null, 0), "utf8");
}

export function roleForToken(
  share: StoredShare,
  token: string
): "viewer" | "editor" | null {
  if (token === share.editorToken) return "editor";
  if (token === share.viewerToken) return "viewer";
  return null;
}

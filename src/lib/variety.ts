import type { Kind, PublicProduct } from "../types/products";

const TRAYS = [18, 12, 6]; // full rows of six, and of three on a phone

/** Pieces in stock to fill a tray with, one of each kind by turns, newest first. Null when they would not show any variety. */
export function variety(products: PublicProduct[]) {
  const byKind = new Map<Kind, PublicProduct[]>();
  for (const product of products) {
    if (product.inStock) byKind.set(product.kind, [...(byKind.get(product.kind) ?? []), product]);
  }
  const rows = [...byKind].sort(([, a], [, b]) => b.length - a.length);
  const count = rows.reduce((sum, [, pieces]) => sum + pieces.length, 0);
  const slots = TRAYS.find((size) => size <= count);
  if (!slots || rows.length < 2) return null;

  const pieces: PublicProduct[] = [];
  for (let turn = 0; pieces.length < slots; turn++) {
    for (const [, row] of rows) if (row[turn] && pieces.length < slots) pieces.push(row[turn]);
  }
  return { pieces, count, kinds: rows.map(([kind, { length }]) => ({ kind, count: length })) };
}

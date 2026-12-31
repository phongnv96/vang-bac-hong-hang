import { GOLD, MATERIALS } from "../configs/products.ts";
import type { PriceRow } from "../types/prices";
import type { Material, Price, Pricing, PublicProduct, Size } from "../types/products";
import { parseVNDToNumber } from "./utils.ts";

const ASK: Price = { kind: "ask" };
const byWeight = (material: Material) => (GOLD as readonly string[]).includes(material);

/** What the shop asks per chỉ, from the rows of the price board. A price not posted is left out. */
export function sellPrices(board: PriceRow[]): Map<Material, number> {
  const sell = new Map<Material, number>();
  for (const material of Object.keys(MATERIALS) as Material[]) {
    const price = parseVNDToNumber(board.find((row) => row.name === MATERIALS[material])?.sell ?? "");
    if (price > 0) sell.set(material, price);
  }
  return sell;
}

/** `sell` holds what the shop asks today per chỉ, by material. */
export function priceOf(
  product: { pricing: Pricing; material: Material },
  size: Pick<Size, "weight" | "labour" | "price">,
  sell: Map<Material, number>
): Price {
  if (product.pricing === "fixed") return size.price ? { kind: "fixed", total: size.price } : ASK;
  const perChi = sell.get(product.material);
  if (product.pricing !== "weight" || !byWeight(product.material)) return ASK;
  if (!perChi || !size.weight || size.labour === null) return ASK;
  // Rounded here and not at the end, so that the lines the customer reads add up. The weight goes in as whole
  // thousandths: 2.05 as a fraction is a little less than 2.05, and would turn a half down.
  const gold = Math.round((perChi * Math.round(size.weight * 1000)) / 1_000_000) * 1000;
  return { kind: "weight", perChi, gold, labour: size.labour, total: gold + size.labour };
}

/** The price to show for a piece as a whole. `several`: its sizes cost different amounts. */
export function lowest(sizes: { inStock: boolean; price: Price }[]): { price: Price; several: boolean } {
  const inStock = sizes.filter((size) => size.inStock);
  const prices = (inStock.length ? inStock : sizes)
    .map((size) => size.price)
    .filter((price) => price.kind !== "ask")
    .sort((a, b) => a.total - b.total);
  if (!prices.length) return { price: ASK, several: false };
  return { price: prices[0], several: prices[0].total !== prices[prices.length - 1].total };
}

/** Chỉ, with a comma or a point before the fraction, to a thousandth. */
export function parseWeight(text: string): number | null {
  const n = /^\d+([.,]\d+)?$/.test(text.trim()) ? Number(text.trim().replace(",", ".")) : 0;
  const rounded = Math.round(n * 1000) / 1000;
  return rounded > 0 ? rounded : null;
}

export const formatWeight = (weight: number) => `${String(weight).replace(".", ",")} chỉ`;

/** Lightest to heaviest of the sizes a customer can have: those in stock, or all of a piece that is sold out. */
export function weights({ sizes, inStock }: Pick<PublicProduct, "sizes" | "inStock">): number[] {
  return sizes
    .flatMap((size) => (size.weight !== null && (size.inStock || !inStock) ? size.weight : []))
    .sort((a, b) => a - b);
}

export function weightSpan(sorted: number[]): string | null {
  if (!sorted.length) return null;
  const [least, most] = [sorted[0], sorted[sorted.length - 1]];
  return least === most ? formatWeight(least) : `${String(least).replace(".", ",")} đến ${formatWeight(most)}`;
}

export const weightText = (product: Pick<PublicProduct, "sizes" | "inStock">) => weightSpan(weights(product));

/** Đồng, where points and spaces only group digits. */
export function parseMoney(text: string): number | null {
  const digits = text.replace(/[\s.đ]/gi, "");
  return /^\d{1,12}$/.test(digits) ? Number(digits) : null;
}

/** What the customer reads out on the phone, and the address of the piece. */
export const formatCode = (code: number) => `HH-${String(code).padStart(3, "0")}`;

export function parseCode(text: string): number | null {
  const code = Number(/^hh-?(\d{1,9})$/i.exec(text)?.[1] ?? 0);
  return code > 0 ? code : null;
}

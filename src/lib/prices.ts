import { type PriceRow } from "@/types/prices";
import { DEFAULT_PRICES, STORAGE_KEY } from "@/configs/prices";

export function loadPrices(): PriceRow[] {
  if (typeof window === "undefined") return DEFAULT_PRICES;
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) return JSON.parse(saved);
  } catch {}
  return DEFAULT_PRICES;
}

/** The same for two boards with the same prices posted. */
export const boardKey = (rows: PriceRow[]) =>
  JSON.stringify(rows.filter(({ buy, sell }) => buy || sell).map(({ name, buy, sell }) => [name, buy, sell]));

export function savePrices(prices: PriceRow[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(prices));
}

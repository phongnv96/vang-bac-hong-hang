import { GOLD, MATERIALS } from "../../../configs/products.ts";
import { lowest, parseMoney, parseWeight, priceOf } from "../../../lib/product-pricing.ts";
import type { ProductInput } from "../../../lib/product-schema";
import type { Audience, Kind, Material, Price, Pricing, Product } from "../../../types/products";

export interface SizeDraft {
  id?: string;
  label: string;
  quantity: string;
  weight: string;
  labour: string;
  price: string;
}

/** The form as typed. */
export interface ProductDraft {
  name: string;
  kind: Kind | null;
  material: Material | null;
  materialNote: string;
  audiences: Audience[];
  collectionIds: string[];
  pricing: Pricing;
  sizes: SizeDraft[];
  stone: string;
  description: string;
  featured: boolean;
}

export const emptySize = (): SizeDraft => ({ label: "", quantity: "1", weight: "", labour: "", price: "" });

export const emptyDraft = (): ProductDraft => ({
  name: "", kind: null, material: null, materialNote: "", audiences: [], collectionIds: [], pricing: "weight",
  sizes: [emptySize()], stone: "", description: "", featured: false,
});

export const usualPricing = (material: Material): Pricing =>
  (GOLD as readonly string[]).includes(material) ? "weight" : "fixed";

export const formatMoney = (n: number) => n.toLocaleString("vi-VN");

export function fromProduct(product: Product): ProductDraft {
  const { name, kind, material, materialNote, audiences, collectionIds, pricing, stone, description, featured } = product;
  return {
    name, kind, material, materialNote, audiences, collectionIds, pricing, stone, description, featured,
    sizes: product.sizes.map((size) => ({
      id: size.id,
      label: size.label,
      quantity: String(size.quantity),
      weight: size.weight === null ? "" : String(size.weight).replace(".", ","),
      labour: size.labour === null ? "" : formatMoney(size.labour),
      price: size.price === null ? "" : formatMoney(size.price),
    })),
  };
}

const NO_LABOUR = "Chưa nhập tiền công";

function readSize(size: SizeDraft, pricing: Pricing) {
  return {
    ...(size.id && { id: size.id }),
    label: size.label.trim(),
    quantity: /^\d+$/.test(size.quantity.trim()) ? Number(size.quantity) : null,
    weight: pricing === "fixed" ? null : parseWeight(size.weight),
    labour: pricing === "weight" ? parseMoney(size.labour) : null,
    price: pricing === "fixed" ? parseMoney(size.price) || null : null,
  };
}

/** What the API takes, or the first thing still missing in the order of the form. */
export function toInput(
  draft: ProductDraft,
  images: string[]
): { input: ProductInput; error?: undefined } | { input?: undefined; error: string } {
  const { kind, material, pricing } = draft;
  if (!images.length) return { error: "Chưa có ảnh" };
  if (!draft.name.trim()) return { error: "Chưa nhập tên món" };
  if (!kind) return { error: "Chưa chọn là món gì" };
  if (!material) return { error: "Chưa chọn chất liệu" };
  if (!draft.audiences.length) return { error: "Chưa chọn món này cho ai" };

  const sizes = [];
  for (const typed of draft.sizes) {
    const size = readSize(typed, pricing);
    const { quantity } = size;
    if (quantity === null) return { error: typed.quantity.trim() ? "Số lượng phải là số nguyên" : "Chưa nhập số lượng" };
    if (pricing === "weight" && size.weight === null) return { error: "Chưa nhập trọng lượng" };
    if (pricing === "weight" && size.labour === null) return { error: `${NO_LABOUR}, không lấy tiền công thì nhập 0` };
    if (pricing === "fixed" && size.price === null) return { error: "Chưa nhập giá" };
    sizes.push({ ...size, quantity });
  }
  const labels = new Set(sizes.map((size) => size.label.toLowerCase()));
  if (sizes.length > 1 && (labels.has("") || labels.size < sizes.length)) return { error: "Mỗi cỡ cần một tên riêng" };

  return { input: { ...draft, name: draft.name.trim(), kind, material, images, sizes } };
}

/** What a customer will read as the price, and the reason when there is none. */
export function preview(
  draft: ProductDraft,
  sell: Partial<Record<Material, number>>
): { price: Price; several: boolean; reason?: string } {
  const { material, pricing } = draft;
  if (!material) return { price: { kind: "ask" }, several: false, reason: "Chưa chọn chất liệu" };
  const board = new Map(Object.entries(sell) as [Material, number][]);
  const sizes = draft.sizes.map((typed) => readSize(typed, pricing));
  const shown = lowest(
    sizes.map((size) => ({ inStock: Boolean(size.quantity), price: priceOf({ pricing, material }, size, board) }))
  );
  if (shown.price.kind !== "ask" || pricing === "ask") return shown;
  if (pricing === "fixed") return { ...shown, reason: "Chưa nhập giá" };
  if (sizes.some((size) => size.weight === null)) return { ...shown, reason: "Chưa nhập trọng lượng" };
  if (sizes.some((size) => size.labour === null)) return { ...shown, reason: NO_LABOUR };
  return { ...shown, reason: `Hôm nay chưa đăng giá ${MATERIALS[material]}` };
}

/** One unfinished piece, kept on this device. */
export interface Unfinished {
  id: string | null; // of the piece being edited
  draft: ProductDraft;
  images: string[];
}

const KEY = "hong-hang-product-draft";

export function keepUnfinished(work: Unfinished | null): void {
  try {
    if (work) localStorage.setItem(KEY, JSON.stringify(work));
    else localStorage.removeItem(KEY);
  } catch {
    // Private windows may have no storage; the form itself still holds everything
  }
}

export function readUnfinished(): Unfinished | null {
  try {
    const work = JSON.parse(localStorage.getItem(KEY) ?? "null") as Unfinished | null;
    return work && { ...work, draft: { ...emptyDraft(), ...work.draft } };
  } catch {
    return null;
  }
}

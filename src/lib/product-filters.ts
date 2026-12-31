import { AUDIENCES, GOLD, KINDS, MATERIALS, PRICE_BANDS, WEIGHT_BANDS } from "../configs/products.ts";
import type { Audience, Kind, Material, PriceBand, PublicProduct, WeightBand } from "../types/products";
import { weights } from "./product-pricing.ts";

export const PAGE = 24;
const MOST = 240;

export interface Filters {
  kind?: Kind;
  material?: Material | "vang"; // vang: any gold
  audience?: Audience;
  band?: PriceBand;
  weight?: WeightBand;
  collection?: string; // its slug
  inStock: boolean;
  shown: number;
}

type Params = Record<string, string | string[] | undefined>;

/** From the page address, which anybody can write: what is not a filter is left out. */
export function readFilters(params: Params): Filters {
  const text = (name: string) => (typeof params[name] === "string" ? params[name] : "");
  const key = <T extends string>(name: string, names: Record<T, unknown>) =>
    Object.hasOwn(names, text(name)) ? { value: text(name) as T } : undefined;

  const kind = key<Kind>("loai", KINDS)?.value;
  const material = text("chat-lieu") === "vang" ? "vang" : key<Material>("chat-lieu", MATERIALS)?.value;
  const audience = key<Audience>("cho", AUDIENCES)?.value;
  const band = key<PriceBand>("gia", PRICE_BANDS)?.value;
  const weight = key<WeightBand>("nang", WEIGHT_BANDS)?.value;
  const collection = /^[a-z0-9]+(-[a-z0-9]+)*$/.test(text("dip")) ? text("dip") : undefined;
  const shown = /^\d{1,6}$/.test(text("xem")) ? Number(text("xem")) : 0;
  return {
    ...(kind && { kind }),
    ...(material && { material }),
    ...(audience && { audience }),
    ...(band && { band }),
    ...(weight && { weight }),
    ...(collection && { collection }),
    inStock: text("con-hang") === "1",
    shown: Math.min(MOST, Math.max(1, Math.ceil(shown / PAGE)) * PAGE),
  };
}

/** The address of a list with something changed. A changed filter starts from the first pieces again. */
export function filterHref(current: Filters, change: Partial<Filters>, path = "/san-pham"): string {
  const next = { ...current, shown: PAGE, ...change };
  const params = new URLSearchParams();
  if (next.collection) params.set("dip", next.collection);
  if (next.kind) params.set("loai", next.kind);
  if (next.material) params.set("chat-lieu", next.material);
  if (next.audience) params.set("cho", next.audience);
  if (next.band) params.set("gia", next.band);
  if (next.weight) params.set("nang", next.weight);
  if (next.inStock) params.set("con-hang", "1");
  if (next.shown > PAGE) params.set("xem", String(next.shown));
  return params.size ? `${path}?${params}` : path;
}

export const isFiltered = (f: Filters) => Boolean(f.kind || f.material || f.audience || f.band || f.weight || f.collection || f.inStock);

const isGold = (material: Material) => (GOLD as readonly string[]).includes(material);

/** `unpriced`, `unweighed`: how many pieces are left out of a band because they have no price or weight to compare. */
export function applyFilters(
  products: PublicProduct[],
  f: Filters,
  collectionId?: string // of f.collection, when there is such a collection
): { items: PublicProduct[]; unpriced: number; unweighed: number } {
  const fitting = products.filter(
    (p) =>
      (!f.kind || p.kind === f.kind) &&
      (!f.material || (f.material === "vang" ? isGold(p.material) : p.material === f.material)) &&
      (!f.audience || p.audiences.includes(f.audience)) &&
      (!f.collection || (collectionId !== undefined && p.collectionIds.includes(collectionId))) &&
      (!f.inStock || p.inStock)
  );
  const totals = (p: PublicProduct) =>
    p.sizes.flatMap((size) => (size.price.kind !== "ask" && (size.inStock || !p.inStock) ? size.price.total : []));
  const within = (band: readonly [number, number] | undefined, values: number[]) =>
    !band || values.some((value) => value >= band[0] && value < band[1]);
  const weighed = fitting.filter((p) => within(f.weight && WEIGHT_BANDS[f.weight], weights(p)));
  const items = weighed.filter((p) => within(f.band && PRICE_BANDS[f.band], totals(p)));
  return {
    items: items.toSorted(
      (a, b) =>
        Number(b.inStock) - Number(a.inStock) ||
        Number(b.featured) - Number(a.featured) ||
        b.createdAt.localeCompare(a.createdAt)
    ),
    unpriced: f.band ? weighed.filter((p) => !totals(p).length).length : 0,
    unweighed: f.weight ? fitting.filter((p) => !weights(p).length).length : 0,
  };
}

/** The choices that would find something. */
export function optionsIn(products: PublicProduct[]) {
  const materials = (Object.keys(MATERIALS) as Material[]).filter((m) => products.some((p) => p.material === m));
  return {
    kinds: (Object.keys(KINDS) as Kind[]).filter((k) => products.some((p) => p.kind === k)),
    materials: [...(materials.some(isGold) ? (["vang"] as const) : []), ...materials],
    audiences: (Object.keys(AUDIENCES) as Audience[]).filter((a) => products.some((p) => p.audiences.includes(a))),
  };
}

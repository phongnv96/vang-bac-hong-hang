import { AUDIENCES, GOLD, KINDS, MATERIALS, PRICE_BANDS } from "../configs/products.ts";
import type { Audience, Kind, Material, PriceBand, PublicProduct } from "../types/products";

export const PAGE = 24;
const MOST = 240;

export interface Filters {
  kind?: Kind;
  material?: Material | "vang"; // vang: any gold
  audience?: Audience;
  band?: PriceBand;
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
  const collection = /^[a-z0-9]+(-[a-z0-9]+)*$/.test(text("dip")) ? text("dip") : undefined;
  const shown = /^\d{1,6}$/.test(text("xem")) ? Number(text("xem")) : 0;
  return {
    ...(kind && { kind }),
    ...(material && { material }),
    ...(audience && { audience }),
    ...(band && { band }),
    ...(collection && { collection }),
    inStock: text("con-hang") === "1",
    shown: Math.min(MOST, Math.max(1, Math.ceil(shown / PAGE)) * PAGE),
  };
}

/** The address of the list with something changed. A changed filter starts from the first pieces again. */
export function filterHref(current: Filters, change: Partial<Filters>): string {
  const next = { ...current, shown: PAGE, ...change };
  const params = new URLSearchParams();
  if (next.collection) params.set("dip", next.collection);
  if (next.kind) params.set("loai", next.kind);
  if (next.material) params.set("chat-lieu", next.material);
  if (next.audience) params.set("cho", next.audience);
  if (next.band) params.set("gia", next.band);
  if (next.inStock) params.set("con-hang", "1");
  if (next.shown > PAGE) params.set("xem", String(next.shown));
  return params.size ? `/san-pham?${params}` : "/san-pham";
}

export const isFiltered = (f: Filters) => Boolean(f.kind || f.material || f.audience || f.band || f.collection || f.inStock);

const isGold = (material: Material) => (GOLD as readonly string[]).includes(material);

/** `unpriced`: how many pieces fit everything but the price band because they have no price to compare. */
export function applyFilters(
  products: PublicProduct[],
  f: Filters,
  collectionId?: string // of f.collection, when there is such a collection
): { items: PublicProduct[]; unpriced: number } {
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
  const [from, to] = f.band ? PRICE_BANDS[f.band] : [0, Infinity];
  const items = f.band ? fitting.filter((p) => totals(p).some((total) => total >= from && total < to)) : fitting;
  return {
    items: items.toSorted(
      (a, b) =>
        Number(b.inStock) - Number(a.inStock) ||
        Number(b.featured) - Number(a.featured) ||
        b.createdAt.localeCompare(a.createdAt)
    ),
    unpriced: f.band ? fitting.filter((p) => !totals(p).length).length : 0,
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

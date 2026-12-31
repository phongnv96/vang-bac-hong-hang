import { KINDS, MATERIALS, PRICE_BANDS } from "../configs/products.ts";
import type { PriceRow } from "../types/prices";
import type { Audience, Collection, Kind, Material, PublicProduct, WeightBand } from "../types/products";
import { filterHref, isFiltered, readFilters, type Filters } from "./product-filters.ts";
import { lowest, weights, weightSpan } from "./product-pricing.ts";
import { formatVND, parseVNDToNumber } from "./utils.ts";

/** What people come to the shop for. The keys are the addresses of the pages. */
export const CORNER_NAMES = {
  "tich-tru": "Vàng tích trữ",
  "do-cuoi": "Đồ cưới",
  "trang-suc-vang": "Trang sức vàng",
  "trang-suc-bac": "Trang sức bạc",
} as const;

export type CornerId = keyof typeof CORNER_NAMES;
export const CORNERS = Object.keys(CORNER_NAMES) as CornerId[];

const MATERIALS_OF: Partial<Record<CornerId, Material[]>> = {
  "tich-tru": ["nhan-tron"],
  "trang-suc-vang": ["nu-trang", "vang-10k"],
  "trang-suc-bac": ["bac"],
};

/** Whom people ask for first: silver for a baby, gold for a woman. */
export const AUDIENCES_OF: Partial<Record<CornerId, Audience[]>> = {
  "trang-suc-vang": ["nu", "nam", "tre-em"],
  "trang-suc-bac": ["tre-em", "nu", "nam"],
};
const SHORT: Record<Audience, string> = { nu: "Nữ", nam: "Nam", "tre-em": "Bé" };
/** On a button the first word will do. */
const SHORT_KIND: Partial<Record<Kind, string>> = { "lac-vong": "Lắc" };
const WEDDING_KINDS: Kind[] = ["kieng", "lac-vong", "nhan", "bong-tai", "day-chuyen", "mat-day", "khac"];

type Field = "weight" | "audience" | "kind" | "material" | "band";
export const CORNER_FIELDS: Record<CornerId, Field[]> = {
  "tich-tru": [],
  "do-cuoi": ["weight", "kind", "material"],
  "trang-suc-vang": ["audience", "kind", "material", "band"],
  "trang-suc-bac": ["audience", "kind", "band"],
};

export const WEIGHT_NAMES: Record<WeightBand, string> = {
  "duoi-1": "Dưới 1 chỉ",
  "1-2": "1 đến dưới 2 chỉ",
  "2-5": "2 đến dưới 5 chỉ",
  "tu-5": "Từ 5 chỉ",
};

const ALL = readFilters({});

/** `weddingId`: of the owner's collection of wedding pieces. */
export function inCorner(id: CornerId, products: PublicProduct[], weddingId: string | undefined): PublicProduct[] {
  if (id === "do-cuoi") return products.filter((p) => weddingId !== undefined && p.collectionIds.includes(weddingId));
  return products.filter((p) => MATERIALS_OF[id]!.includes(p.material));
}

/** Only the filters this corner offers: one that is on has to be in sight. */
export function cornerFilters(id: CornerId, all: Filters): Filters {
  const kept: Filters = { inStock: all.inStock, shown: all.shown };
  for (const field of CORNER_FIELDS[id]) if (all[field]) Object.assign(kept, { [field]: all[field] });
  const own = MATERIALS_OF[id];
  if (own && !own.includes(kept.material as Material)) delete kept.material;
  return kept;
}

export interface Answer {
  question: string;
  answer: string;
  note?: string;
}

/** What the shop would say across the counter. `sell`: of one chỉ of plain ring, today. `filters`: those `pieces` were chosen by. */
export function answerOf(
  id: CornerId,
  pieces: PublicProduct[],
  { sell, filters = ALL }: { sell?: number | null; filters?: Filters } = {}
): Answer {
  if (id === "tich-tru") {
    const question = "Hôm nay một chỉ bao nhiêu?";
    return sell ? { question, answer: `${formatVND(sell)} đ`, note: "giá tiệm đăng hôm nay" } : { question, answer: "Gọi tiệm hỏi giá" };
  }

  const here = pieces.filter((p) => p.inStock);
  const forBaby = here.filter((p) => p.audiences.includes("tre-em"));
  const askBaby = id === "trang-suc-bac" && (filters.audience ? filters.audience === "tre-em" : !isFiltered(filters) && (forBaby.length > 0 || !here.length));
  const question =
    id === "do-cuoi"
      ? "Đồ cưới có loại mấy chỉ?"
      : id === "trang-suc-vang"
        ? "Mẫu nhẹ tiền nhất bao nhiêu?"
        : askBaby
          ? "Có đồ bạc cho bé không?"
          : "Có những đồ bạc nào?";
  // Never "none": the goldsmith makes pieces to order
  if (!here.length) return { question, answer: "Nhắn Zalo hỏi tiệm" };

  const count = `${here.length} món đang có`;
  if (id === "do-cuoi") {
    if (filters.weight) {
      const band = WEIGHT_NAMES[filters.weight];
      return { question, answer: `${here.length} món, ${band[0].toLowerCase()}${band.slice(1)}` };
    }
    const span = weightSpan(here.flatMap(weights).sort((a, b) => a - b));
    return span ? { question, answer: span, note: count } : { question, answer: count };
  }

  const counted = askBaby ? forBaby : here;
  const [from, to] = filters.band ? PRICE_BANDS[filters.band] : [0, Infinity];
  const { price } = lowest(
    counted.flatMap(({ sizes }) =>
      sizes.filter((size) => size.inStock && size.price.kind !== "ask" && size.price.total >= from && size.price.total < to)
    )
  );
  const cheapest = price.kind !== "ask" && `${formatVND(price.total)} đ`;
  const estimate = price.kind === "weight";
  if (id === "trang-suc-vang") {
    return cheapest ? { question, answer: `${estimate ? "Khoảng " : ""}${cheapest}`, note: count } : { question, answer: count };
  }
  return {
    question,
    answer: askBaby ? `${counted.length} món cho bé` : count,
    ...(cheapest && { note: `từ ${estimate ? "khoảng " : ""}${cheapest}` }),
  };
}

export const cornerPath = (id: CornerId) => `/${id}`;

/** Straight to a part of the corner; only parts that have something to show. */
export function choicesOf(id: CornerId, pieces: PublicProduct[]): { label: string; href: string }[] {
  if (id === "tich-tru") return [{ label: "Tính theo số chỉ", href: "/tich-tru#bang-tinh" }];
  const audiences = AUDIENCES_OF[id];
  if (audiences) {
    return audiences
      .filter((audience) => pieces.some((p) => p.audiences.includes(audience)))
      .map((audience) => ({ label: SHORT[audience], href: filterHref(ALL, { audience }, cornerPath(id)) }));
  }
  return WEDDING_KINDS.filter((kind) => pieces.some((p) => p.kind === kind))
    .slice(0, 3)
    .map((kind) => ({ label: SHORT_KIND[kind] ?? KINDS[kind], href: filterHref(ALL, { kind }, cornerPath(id)) }));
}

export interface Door extends Answer {
  id: CornerId;
  name: string;
  choices: { label: string; href: string }[];
}

export const weddingOf = (collections: Collection[]) => collections.find(({ slug }) => slug === "do-cuoi");

/** Without `shop`, when its pieces and prices could not be read, the doors still open and say to call. */
export function doorsOf(shop?: { products: PublicProduct[]; collections: Collection[]; board: PriceRow[] }): Door[] {
  const wedding = shop && weddingOf(shop.collections);
  return CORNERS.map((id) => {
    const pieces = shop ? inCorner(id, shop.products, wedding?.id) : [];
    return {
      id,
      name: (id === "do-cuoi" && wedding?.name) || CORNER_NAMES[id],
      ...answerOf(id, pieces, { sell: shop && savings(shop.board).sell }),
      ...(!shop && { answer: "Gọi tiệm" }),
      choices: shop ? choicesOf(id, pieces) : [],
    };
  });
}

export interface Group {
  key: string;
  name: string;
  items: PublicProduct[];
  href: string; // the corner with only this group
}

/** Wedding pieces by what they are, jewellery by who wears it. */
export function groupsOf(id: CornerId, pieces: PublicProduct[]): Group[] {
  const audiences = AUDIENCES_OF[id];
  const groups: Group[] = audiences
    ? audiences.map((audience) => ({
        key: audience,
        name: `Cho ${SHORT[audience].toLowerCase()}`,
        items: pieces.filter((p) => p.audiences.includes(audience)),
        href: filterHref(ALL, { audience }, cornerPath(id)),
      }))
    : id === "do-cuoi"
      ? WEDDING_KINDS.map((kind) => ({
          key: kind,
          name: KINDS[kind],
          items: pieces.filter((p) => p.kind === kind),
          href: filterHref(ALL, { kind }, cornerPath(id)),
        }))
      : [];
  return groups.filter(({ items }) => items.length > 0);
}

/** Amounts people save in: 1, 2 and 5 chỉ, and a cây of ten. */
export const SAVINGS = [1, 2, 5, 10];

/** Of one chỉ of plain ring: what the shop pays and what it asks. */
export function savings(board: PriceRow[]): { buy: number | null; sell: number | null } {
  const row = board.find(({ name }) => name === MATERIALS["nhan-tron"]);
  return { buy: parseVNDToNumber(row?.buy ?? "") || null, sell: parseVNDToNumber(row?.sell ?? "") || null };
}

/** A featured piece to show what a price is made of, in a size in stock whose gold and labour are known today. */
export function takenApart(products: PublicProduct[]) {
  for (const product of products) {
    if (!product.featured) continue;
    for (const size of product.sizes) {
      if (size.inStock && size.weight !== null && size.price.kind === "weight") {
        return { product, size: { ...size, weight: size.weight, price: size.price } };
      }
    }
  }
  return null;
}

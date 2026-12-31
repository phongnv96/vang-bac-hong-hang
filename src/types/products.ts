import type { AUDIENCES, KINDS, MATERIALS, PRICE_BANDS, WEIGHT_BANDS } from "@/configs/products";

export type Kind = keyof typeof KINDS;
export type Material = keyof typeof MATERIALS;
export type Audience = keyof typeof AUDIENCES;
export type PriceBand = keyof typeof PRICE_BANDS;
export type WeightBand = keyof typeof WEIGHT_BANDS;
export type Pricing = "weight" | "fixed" | "ask";

export interface Size {
  id: string;
  label: string;
  quantity: number;
  weight: number | null; // chỉ
  labour: number | null;
  price: number | null;
}

/** As the owner sees it. Never send this to a visitor: it holds the stock. */
export interface Product {
  id: string;
  code: number;
  name: string;
  kind: Kind;
  material: Material;
  materialNote: string;
  audiences: Audience[];
  pricing: Pricing;
  stone: string;
  description: string;
  featured: boolean;
  hidden: boolean;
  createdAt: string;
  updatedAt: string; // of its details; a sale does not count
  sizes: Size[];
  images: string[];
  collectionIds: string[];
}

export type Price =
  | { kind: "weight"; total: number } // gold and labour together: the shop does not give out its labour
  | { kind: "fixed"; total: number }
  | { kind: "ask" };

export interface PublicSize {
  id: string;
  label: string;
  weight: number | null;
  inStock: boolean;
  price: Price;
}

export interface PublicProduct extends Omit<Product, "sizes" | "hidden" | "updatedAt"> {
  sizes: PublicSize[];
  inStock: boolean;
  from: { price: Price; several: boolean };
  isNew: boolean;
}

export interface Collection {
  id: string;
  slug: string;
  name: string;
  intro: string;
  coverUrl: string | null;
  startsOn: string | null; // YYYY-MM-DD
  endsOn: string | null;
  builtin: boolean; // an entry of the product page: can be renamed, not deleted
}

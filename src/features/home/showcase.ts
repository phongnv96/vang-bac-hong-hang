import { listCollections, seasonWith } from "@/lib/collections";
import { doorsOf, takenApart, type Door } from "@/lib/corners";
import { listPublicProducts, todayBoard } from "@/lib/products";
import type { PriceRow } from "@/types/prices";
import type { Collection, PublicProduct } from "@/types/products";

interface Showcase {
  board: PriceRow[]; // that the rest was priced by
  doors: Door[];
  season: { collection: Collection; products: PublicProduct[] }[];
  apart: ReturnType<typeof takenApart>;
}

/** The shop's own pieces for the home page. Without the database the page stands as it does before any piece is posted. */
export async function loadShowcase(): Promise<Showcase> {
  try {
    const [products, collections, board] = await Promise.all([listPublicProducts(), listCollections(), todayBoard()]);
    return {
      board,
      doors: doorsOf({ products, collections, board }),
      season: seasonWith(products, collections).map((collection) => ({
        collection,
        products: products.filter(({ collectionIds }) => collectionIds.includes(collection.id)),
      })),
      apart: takenApart(products),
    };
  } catch (error) {
    console.error("[home] pieces not loaded:", error);
    return { board: [], doors: doorsOf(), season: [], apart: null };
  }
}

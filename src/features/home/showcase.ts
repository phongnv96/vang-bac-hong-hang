import { listCollections, seasonWith } from "@/lib/collections";
import { doorsOf, type Door } from "@/lib/corners";
import { listPublicProducts, todayBoard } from "@/lib/products";
import type { PriceRow } from "@/types/prices";
import type { Collection, PublicProduct } from "@/types/products";

const PIECES = 4;

interface Showcase {
  board: PriceRow[]; // that the rest was priced by
  doors: Door[];
  season: { collection: Collection; products: PublicProduct[] }[];
  featured: PublicProduct[]; // at most four
}

/** The shop's own pieces for the home page. Without the database the page stands as it does before any piece is posted. */
export async function loadShowcase(): Promise<Showcase> {
  try {
    const [products, collections, board] = await Promise.all([listPublicProducts(), listCollections(), todayBoard()]);
    const featured = products.filter((product) => product.featured && product.inStock).slice(0, PIECES);
    return {
      board,
      doors: doorsOf({ products, collections, board }),
      season: seasonWith(products, collections).map((collection) => ({
        collection,
        products: products.filter(({ collectionIds }) => collectionIds.includes(collection.id)),
      })),
      featured,
    };
  } catch (error) {
    console.error("[home] pieces not loaded:", error);
    return { board: [], doors: doorsOf(), season: [], featured: [] };
  }
}

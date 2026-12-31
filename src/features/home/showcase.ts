import { listCollections, seasonWith } from "@/lib/collections";
import { listPublicProducts } from "@/lib/products";
import type { Collection, PublicProduct } from "@/types/products";

const PIECES = 4;

interface Showcase {
  season: { collection: Collection; products: PublicProduct[] }[];
  featured: PublicProduct[]; // four or none: stock photographs never stand between real ones
}

/** The shop's own pieces for the home page. Without the database the page stands as it does before any piece is posted. */
export async function loadShowcase(): Promise<Showcase> {
  try {
    const [products, collections] = await Promise.all([listPublicProducts(), listCollections()]);
    const featured = products.filter((product) => product.featured && product.inStock).slice(0, PIECES);
    return {
      season: seasonWith(products, collections).map((collection) => ({
        collection,
        products: products.filter(({ collectionIds }) => collectionIds.includes(collection.id)),
      })),
      featured: featured.length === PIECES ? featured : [],
    };
  } catch (error) {
    console.error("[home] pieces not loaded:", error);
    return { season: [], featured: [] };
  }
}

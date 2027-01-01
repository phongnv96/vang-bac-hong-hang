import { AUDIENCES } from "@/configs/products";
import { materialName } from "@/features/products/components/product-card";
import { listCollections, seasonWith } from "@/lib/collections";
import { doorsOf, type Door } from "@/lib/corners";
import { formatCode, weightText } from "@/lib/product-pricing";
import { listPublicProducts, todayBoard } from "@/lib/products";
import { variety } from "@/lib/variety";
import type { PriceRow } from "@/types/prices";
import type { Collection, PublicProduct } from "@/types/products";
import type { TrayProps } from "./tray";

interface Showcase {
  board: PriceRow[]; // that the rest was priced by
  doors: Door[];
  season: { collection: Collection; products: PublicProduct[] }[];
  tray: TrayProps | null;
}

/** The shop's own pieces for the home page. Without the database the page stands as it does before any piece is posted. */
export async function loadShowcase(): Promise<Showcase> {
  try {
    const [products, collections, board] = await Promise.all([listPublicProducts(), listCollections(), todayBoard()]);
    const many = variety(products);
    return {
      board,
      doors: doorsOf({ products, collections, board }),
      season: seasonWith(products, collections).map((collection) => ({
        collection,
        products: products.filter(({ collectionIds }) => collectionIds.includes(collection.id)),
      })),
      tray: many && {
        ...many,
        pieces: many.pieces.map((piece) => ({
          href: `/san-pham/${formatCode(piece.code)}`,
          name: piece.name,
          images: piece.images.slice(0, 4),
          kind: piece.kind,
          weight: weightText(piece),
          from: piece.from,
          facts: [
            ["Chất liệu", materialName(piece)],
            ["Dành cho", piece.audiences.map((audience) => AUDIENCES[audience]).join(", ")],
            ["Cỡ còn hàng", piece.sizes.flatMap(({ inStock, label }) => (inStock && label ? label : [])).join(", ")],
            ["Đá", piece.stone],
            ["Mã món", formatCode(piece.code)],
          ].filter(([, value]) => value),
        })),
      },
    };
  } catch (error) {
    console.error("[home] pieces not loaded:", error);
    return { board: [], doors: doorsOf(), season: [], tray: null };
  }
}

import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { ProductListContainer } from "@/features/products";
import { cornerFilters, cornerPath, doorsOf } from "@/lib/corners";
import { filterHref, readFilters } from "@/lib/product-filters";
import { listCollections, seasonWith } from "@/lib/collections";
import { listPublicProducts, todayBoard } from "@/lib/products";

export const dynamic = "force-dynamic";

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

/** A link to a collection is made to be sent around: it introduces itself with its own name and picture. */
export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const [products, collections, params] = await Promise.all([listPublicProducts(), listCollections(), searchParams]);
  const slug = readFilters(params).collection;
  const collection = collections.find((c) => slug === c.slug);
  const newest = products.find((p) => !collection || p.collectionIds.includes(collection.id));
  const title = `${collection?.name ?? "Trang sức tại tiệm"} - Vàng Bạc Hồng Hằng`;
  const description =
    collection?.intro ||
    "Nhẫn, dây chuyền, lắc, bông tai vàng và bạc đang có tại Vàng Bạc Hồng Hằng, giá theo giá vàng hôm nay.";
  const url = collection ? `/san-pham?dip=${collection.slug}` : "/san-pham";
  const image = collection?.coverUrl ?? newest?.images[0] ?? "/opengraph-image.png";
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { title, description, url, images: [image], locale: "vi_VN", siteName: "Vàng Bạc Hồng Hằng" },
  };
}

export default async function ProductListPage({ searchParams }: Props) {
  const filters = { ...readFilters(await searchParams), weight: undefined }; // the list has no such filter
  if (filters.collection === "do-cuoi") redirect(filterHref(cornerFilters("do-cuoi", filters), {}, cornerPath("do-cuoi")));
  const [products, collections, board] = await Promise.all([listPublicProducts(), listCollections(), todayBoard()]);
  return (
    <ProductListContainer
      products={products}
      collections={collections}
      season={seasonWith(products, collections)}
      filters={filters}
      doors={doorsOf({ products, collections, board })}
    />
  );
}

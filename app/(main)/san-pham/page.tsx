import type { Metadata } from "next";
import { ProductListContainer } from "@/features/products";
import { readFilters } from "@/lib/product-filters";
import { listCollections, seasonWith } from "@/lib/collections";
import { listPublicProducts } from "@/lib/products";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Trang sức tại tiệm - Vàng Bạc Hồng Hằng",
  description: "Nhẫn, dây chuyền, lắc, bông tai vàng và bạc đang có tại Vàng Bạc Hồng Hằng, giá theo giá vàng hôm nay.",
  alternates: { canonical: "/san-pham" },
};

export default async function ProductListPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const [products, collections, params] = await Promise.all([listPublicProducts(), listCollections(), searchParams]);
  return (
    <ProductListContainer
      products={products}
      collections={collections}
      season={seasonWith(products, collections)}
      filters={readFilters(params)}
    />
  );
}

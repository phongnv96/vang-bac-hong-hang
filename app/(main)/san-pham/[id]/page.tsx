import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { KINDS } from "@/configs/products";
import { ProductDetailContainer } from "@/features/products";
import { applyFilters, readFilters } from "@/lib/product-filters";
import { formatCode, parseCode } from "@/lib/product-pricing";
import { getPublicProduct, listPublicProducts } from "@/lib/products";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ id: string }> };

async function find({ params }: Props) {
  const { id } = await params;
  const code = parseCode(id);
  const product = code === null ? null : await getPublicProduct(code);
  if (!product) notFound();
  return { product, exact: id === formatCode(product.code) };
}

// No price here: a link passed around would show yesterday's
export async function generateMetadata(props: Props): Promise<Metadata> {
  const { product } = await find(props);
  const title = `${product.name} (${formatCode(product.code)}) - Vàng Bạc Hồng Hằng`;
  const description = `${KINDS[product.kind]} tại Vàng Bạc Hồng Hằng. Xem ảnh, giá theo giá vàng hôm nay và nhắn Zalo hỏi tiệm.`;
  const url = `/san-pham/${formatCode(product.code)}`;
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { title, description, url, images: [product.images[0]], locale: "vi_VN", siteName: "Vàng Bạc Hồng Hằng" },
  };
}

export default async function ProductDetailPage(props: Props) {
  const { product, exact } = await find(props);
  if (!exact) redirect(`/san-pham/${formatCode(product.code)}`);
  const { items } = applyFilters(await listPublicProducts(), { ...readFilters({}), kind: product.kind, inStock: true });
  return <ProductDetailContainer product={product} similar={items.filter(({ id }) => id !== product.id).slice(0, 4)} />;
}

import type { Metadata } from "next";
import { listCollections } from "@/lib/collections";
import { CORNER_NAMES, choicesOf, cornerFilters, cornerPath, inCorner, weddingOf, type CornerId } from "@/lib/corners";
import { applyFilters, readFilters } from "@/lib/product-filters";
import { listPublicProducts, todayBoard } from "@/lib/products";
import { CornerContainer } from "./containers/corner.container";
import { SavingsContainer } from "./containers/savings.container";

export type CornerPageProps = { searchParams: Promise<Record<string, string | string[] | undefined>> };

const ABOUT: Record<CornerId, string> = {
  "tich-tru": "Hôm nay mua 1 chỉ, 2 chỉ, 5 chỉ hay 1 cây nhẫn tròn hết bao nhiêu, bán lại được bao nhiêu. Giá tại tiệm.",
  "do-cuoi": "Kiềng, lắc, nhẫn, bông tai cho ngày cưới đang có tại tiệm. Xem mẫu, số chỉ và giá, rồi nhắn Zalo hỏi tiệm.",
  "trang-suc-vang": "Trang sức vàng cho nữ, nam và trẻ em đang có tại tiệm. Xem mẫu và giá, rồi nhắn Zalo hỏi tiệm.",
  "trang-suc-bac": "Lắc, vòng, dây chuyền, nhẫn bạc cho trẻ em, nữ và nam đang có tại tiệm.",
};

/** The name of the wedding corner is the owner's to change; the address and the picture stay. */
async function nameOf(id: CornerId) {
  const wedding = id === "do-cuoi" ? weddingOf(await listCollections()) : undefined;
  return { name: wedding?.name ?? CORNER_NAMES[id], intro: wedding?.intro || undefined, wedding };
}

// No price here: a link passed around would show yesterday's
export async function cornerMetadata(id: CornerId): Promise<Metadata> {
  const { name, intro } = await nameOf(id);
  const title = `${name} - Vàng Bạc Hồng Hằng`;
  const description = intro ?? ABOUT[id];
  return {
    title,
    description,
    alternates: { canonical: cornerPath(id) },
    openGraph: {
      title,
      description,
      url: cornerPath(id),
      images: [{ url: `/goc/${id}-chia-se.jpg`, width: 1200, height: 630 }],
      locale: "vi_VN",
      siteName: "Vàng Bạc Hồng Hằng",
    },
  };
}

export async function CornerPage({ id, searchParams }: { id: CornerId } & CornerPageProps) {
  const [products, params, { name, intro, wedding }] = await Promise.all([listPublicProducts(), searchParams, nameOf(id)]);
  const pieces = inCorner(id, products, wedding?.id);
  if (id === "tich-tru") {
    return <SavingsContainer board={await todayBoard()} rings={applyFilters(pieces, readFilters({})).items} />;
  }
  const other = id === "trang-suc-vang" ? "trang-suc-bac" : id === "trang-suc-bac" ? "trang-suc-vang" : null;
  const baby = other && choicesOf(other, inCorner(other, products, undefined)).find(({ label }) => label === "Bé");
  return (
    <CornerContainer
      id={id}
      name={name}
      intro={intro}
      pieces={pieces}
      filters={cornerFilters(id, readFilters(params))}
      babyElsewhere={baby ? { label: other === "trang-suc-bac" ? "Xem bạc cho bé" : "Xem vàng cho bé", href: baby.href } : undefined}
    />
  );
}

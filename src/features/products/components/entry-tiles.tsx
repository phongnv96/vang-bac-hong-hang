import Image from "next/image";
import Link from "next/link";
import { applyFilters, filterHref, readFilters, type Filters } from "@/lib/product-filters";
import type { Collection, PublicProduct } from "@/types/products";
import styles from "../products.module.css";

const ALL = readFilters({});

/** What people come in asking for. `products` newest first: the newest of each group is its picture. */
export function EntryTiles({ products, collections }: { products: PublicProduct[]; collections: Collection[] }) {
  const named = (slug: string) => collections.find((collection) => collection.slug === slug);
  const groups: { name?: string; filter: Partial<Filters>; collection?: Collection }[] = [
    { name: named("do-cuoi")?.name, filter: { collection: "do-cuoi" }, collection: named("do-cuoi") },
    { name: "Cho bé", filter: { audience: "tre-em" } },
    { name: named("qua-tang")?.name, filter: { collection: "qua-tang" }, collection: named("qua-tang") },
    { name: "Trang sức vàng", filter: { material: "vang" } },
    { name: "Trang sức bạc", filter: { material: "bac" } },
  ];
  const tiles = groups.flatMap(({ name, filter, collection }) => {
    const found = new Set(applyFilters(products, { ...ALL, ...filter }, collection?.id).items);
    const newest = products.find((product) => found.has(product));
    return name && newest ? { name, href: filterHref(ALL, filter), src: collection?.coverUrl ?? newest.images[0] } : [];
  });

  return (
    <section aria-labelledby="tim-gi">
      <h2 id="tim-gi" className={styles.subtitle}>
        Bạn đang tìm gì?
      </h2>
      <div className={styles.tiles}>
        {tiles.map(({ name, href, src }) => (
          <Link key={href} href={href} className={styles.card}>
            <span className={styles.frame}>
              <Image src={src} alt="" fill sizes="(min-width: 860px) 32vw, 50vw" />
            </span>
            <span className={styles.name}>{name}</span>
          </Link>
        ))}
        {/* Bought for its price, not its looks: it leads to today's prices */}
        <Link href="/#gia-hom-nay" className={styles.card}>
          <span className={styles.frame}>
            <Image src="/home/nhan-vang.jpg" alt="" fill sizes="(min-width: 860px) 32vw, 50vw" />
            <span className={styles.stock}>Ảnh minh họa</span>
          </span>
          <span className={styles.name}>Vàng tích trữ</span>
          <span className={styles.material}>Xem giá nhẫn tròn hôm nay</span>
        </Link>
      </div>
    </section>
  );
}

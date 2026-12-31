import Image from "next/image";
import Link from "next/link";
import type { Collection, PublicProduct } from "@/types/products";
import styles from "./season-banner.module.css";

/** `products`: those on show in the collection, newest first. Without a cover the newest one stands in. */
export function SeasonBanner({ collection, products }: { collection: Collection; products: PublicProduct[] }) {
  return (
    <Link href={`/san-pham?dip=${collection.slug}`} className={styles.banner}>
      <span className={styles.photo}>
        <Image src={collection.coverUrl ?? products[0].images[0]} alt="" fill sizes="(min-width: 860px) 58vw, 100vw" />
      </span>
      <span className={styles.text}>
        <span className={`heading ${styles.name}`}>{collection.name}</span>
        {collection.intro && <span className={styles.intro}>{collection.intro}</span>}
        <span className={styles.more}>Xem {products.length} món trong bộ này</span>
      </span>
    </Link>
  );
}

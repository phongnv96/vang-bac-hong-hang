import Image from "next/image";
import Link from "next/link";
import { SectionTitle } from "@/components/brand/section-title";
import { PriceText } from "@/features/products/components/price-text";
import { formatCode, weightText } from "@/lib/product-pricing";
import type { PublicProduct } from "@/types/products";
import styles from "./display-case.module.css";

/** The pieces the owner puts forward, their photographs standing on the gilt rail of a shop window. */
export function DisplayCase({ pieces }: { pieces: PublicProduct[] }) {
  return (
    <section className={styles.case} aria-label="Đang bày trong tủ">
      <div className={styles.words}>
        <SectionTitle>Đang&nbsp;bày trong&nbsp;tủ</SectionTitle>
        <p className={styles.lead}>Ưng món nào thì nhắn Zalo hỏi giá và cỡ, rồi ghé tiệm thử.</p>
        <Link href="/san-pham" className={styles.all}>
          Xem tất cả trang sức
        </Link>
      </div>
      <ul className={styles.rail}>
        {pieces.map((piece) => {
          const weight = weightText(piece);
          return (
            <li key={piece.id}>
              <Link href={`/san-pham/${formatCode(piece.code)}`} className={styles.piece}>
                <span className={styles.place}>
                  <span className={styles.frame}>
                    <Image src={piece.images[0]} alt="" fill sizes="(min-width: 860px) 15rem, 56vw" />
                  </span>
                </span>
                <span className={styles.name}>{piece.name}</span>
                {weight && <span className={styles.weight}>{weight}</span>}
                <PriceText from={piece.from} />
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

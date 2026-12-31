import Image from "next/image";
import Link from "next/link";
import { SectionTitle } from "@/components/brand/section-title";
import { materialName } from "@/features/products/components/product-card";
import type { takenApart } from "@/lib/corners";
import { formatCode, formatWeight } from "@/lib/product-pricing";
import { formatVND } from "@/lib/utils";
import styles from "./price-parts.module.css";

/** What a price is made of, on a piece that is in the shop today: the gold on one side of it, the labour on the other. */
export function PriceParts({ product, size: { label, weight, price } }: NonNullable<ReturnType<typeof takenApart>>) {
  const href = `/san-pham/${formatCode(product.code)}`;
  return (
    <section className={styles.parts} aria-label="Giá một món gồm những gì?">
      <div className={styles.head}>
        <SectionTitle>Giá một món gồm những gì?</SectionTitle>
        <p>Tiền vàng theo giá tiệm đăng hôm nay, cộng tiền công. Đây là một món đang có ở tiệm.</p>
      </div>
      <Link href={href} className={styles.piece}>
        <span className={styles.frame}>
          <Image src={product.images[0]} alt="" fill sizes="(min-width: 860px) 18rem, 62vw" />
        </span>
        <span className={styles.name}>
          {product.name}
          {label && `, cỡ ${label}`}
        </span>
      </Link>
      <dl className={styles.sum}>
        <div className={styles.gold}>
          <dt>Tiền vàng</dt>
          <dd>{formatVND(price.gold)}</dd>
          <dd className={styles.how}>
            {formatWeight(weight)} {materialName(product)}, mỗi chỉ {formatVND(price.perChi)}
          </dd>
        </div>
        <div className={styles.labour}>
          <dt>Tiền công</dt>
          <dd>{price.labour ? formatVND(price.labour) : "Không tính"}</dd>
          <dd className={styles.how}>mỗi món một khác</dd>
        </div>
        <div className={styles.total}>
          <dt>Cộng lại khoảng</dt>
          <dd>{`${formatVND(price.total)}\u00a0đ`}</dd>
        </div>
      </dl>
      <div className={styles.ways}>
        <Link href={href} className={styles.this}>
          Xem món này
        </Link>
        <Link href="/san-pham" className={styles.all}>
          Xem tất cả trang sức
        </Link>
      </div>
    </section>
  );
}

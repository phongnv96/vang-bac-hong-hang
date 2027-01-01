import Link from "next/link";
import { filterHref, PAGE, readFilters, type Filters } from "@/lib/product-filters";
import type { PublicProduct } from "@/types/products";
import styles from "../products.module.css";
import { AskZalo } from "./ask-zalo";
import { ProductCard } from "./product-card";

interface ResultsProps {
  items: PublicProduct[];
  unpriced: number;
  unweighed: number;
  filters: Filters;
  path: string;
  /** Large and small mixed, to look around. Without it even rows, to compare. */
  showcase?: boolean;
}

export function Results({ items, unpriced, unweighed, filters, path, showcase = false }: ResultsProps) {
  return (
    <>
      {items.length > 0 && (
        <div className={showcase ? styles.window : styles.grid}>
          {items.slice(0, filters.shown).map((product) => (
            <ProductCard key={product.id} product={product} large={showcase && product.featured && product.inStock} />
          ))}
        </div>
      )}
      {unweighed > 0 && <p className={styles.note}>Có {unweighed} món tiệm chưa ghi số chỉ nên không hiện ở đây.</p>}
      {unpriced > 0 && (
        <p className={styles.note}>
          Có {unpriced} món chưa có giá để so nên không hiện ở đây: tiệm báo giá riêng, hoặc hôm nay chưa đăng giá vàng.
        </p>
      )}
      {!items.length && (
        <div className={styles.none}>
          <p>Chưa có món nào như vậy. Tiệm có thợ làm theo mẫu, bạn nhắn Zalo hỏi thử nhé.</p>
          <AskZalo question="Tôi muốn hỏi món như thế này" path={filterHref(filters, {}, path)}>
            Nhắn Zalo hỏi tiệm
          </AskZalo>
          <Link href={filterHref(readFilters({}), {}, path)} className={styles.secondary}>
            Bỏ lọc
          </Link>
        </div>
      )}
      {items.length > filters.shown && (
        <Link href={filterHref(filters, { shown: filters.shown + PAGE }, path)} scroll={false} className={styles.secondary}>
          Xem thêm {Math.min(PAGE, items.length - filters.shown)} món
        </Link>
      )}
    </>
  );
}

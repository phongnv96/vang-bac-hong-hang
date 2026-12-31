import Link from "next/link";
import { SectionTitle } from "@/components/brand/section-title";
import { ZALO_URL } from "@/configs/contact";
import { applyFilters, filterHref, isFiltered, PAGE, readFilters, type Filters } from "@/lib/product-filters";
import type { PublicProduct } from "@/types/products";
import { ProductCard } from "../components/product-card";
import { ProductFilters } from "../components/product-filters";
import styles from "../products.module.css";

const NO_FILTERS = readFilters({});

function AskOnZalo({ children }: { children: string }) {
  return (
    <a href={ZALO_URL} target="_blank" rel="noopener noreferrer" className={styles.primary}>
      {children}
    </a>
  );
}

export function ProductListContainer({ products, filters }: { products: PublicProduct[]; filters: Filters }) {
  if (!products.length) {
    return (
      <div className={styles.page}>
        <SectionTitle as="h1">Trang sức tại tiệm</SectionTitle>
        <p className={styles.lead}>Tiệm đang đưa trang sức lên đây. Nhắn Zalo để xem mẫu.</p>
        <AskOnZalo>Nhắn Zalo xem mẫu</AskOnZalo>
      </div>
    );
  }

  const filtered = isFiltered(filters);
  const { items, unpriced } = applyFilters(products, filters);
  const fresh = products.filter((product) => product.isNew && product.inStock).slice(0, 12);

  return (
    <div className={styles.page}>
      <SectionTitle as="h1">Trang sức tại tiệm</SectionTitle>
      <p className={styles.lead}>Giá tính theo giá vàng tiệm đăng hôm nay. Xem tại đây, mua tại quầy.</p>

      {!filtered && fresh.length >= 4 && (
        <section aria-labelledby="moi-ve">
          <h2 id="moi-ve" className={styles.subtitle}>
            Mới về
          </h2>
          <div className={styles.shelf} tabIndex={0} role="group" aria-labelledby="moi-ve">
            {fresh.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>
      )}

      <section aria-labelledby="tat-ca">
        <h2 id="tat-ca" className={styles.subtitle}>
          {filtered ? `${items.length} món` : "Tất cả món"}
        </h2>
        <ProductFilters filters={filters} products={products} />

        {items.length > 0 && (
          <div className={filtered ? styles.grid : styles.window}>
            {items.slice(0, filters.shown).map((product) => (
              <ProductCard key={product.id} product={product} large={!filtered && product.featured && product.inStock} />
            ))}
          </div>
        )}
        {unpriced > 0 && (
          <p className={styles.note}>Có {unpriced} món tiệm báo giá riêng không hiện ở đây vì chưa so được theo giá.</p>
        )}
        {!items.length && (
          <div className={styles.none}>
            <p>Chưa có món nào như vậy. Tiệm có thợ làm theo mẫu, bạn nhắn Zalo hỏi thử nhé.</p>
            <AskOnZalo>Nhắn Zalo hỏi tiệm</AskOnZalo>
            <Link href={filterHref(NO_FILTERS, {})} className={styles.secondary}>
              Bỏ lọc
            </Link>
          </div>
        )}
        {items.length > filters.shown && (
          <Link href={filterHref(filters, { shown: filters.shown + PAGE })} scroll={false} className={styles.secondary}>
            Xem thêm {Math.min(PAGE, items.length - filters.shown)} món
          </Link>
        )}
      </section>
    </div>
  );
}

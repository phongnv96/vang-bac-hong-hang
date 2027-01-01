import { SectionTitle } from "@/components/brand/section-title";
import type { Door } from "@/lib/corners";
import { applyFilters, isFiltered, type Filters } from "@/lib/product-filters";
import type { Collection, PublicProduct } from "@/types/products";
import { AskZalo } from "../components/ask-zalo";
import { CornerDoors } from "../components/corner-doors";
import { ProductCard } from "../components/product-card";
import { ProductFilters } from "../components/product-filters";
import { Results } from "../components/results";
import { SeasonBanner } from "../components/season-banner";
import corner from "../corners.module.css";
import styles from "../products.module.css";

interface ProductListProps {
  products: PublicProduct[]; // newest first
  collections: Collection[];
  season: Collection[]; // those of `collections` to put forward today
  filters: Filters;
  doors: Door[];
}

export function ProductListContainer({ products, collections, season, filters, doors }: ProductListProps) {
  const entrances = (
    <div className={corner.bleed}>
      <CornerDoors doors={doors} />
    </div>
  );
  if (!products.length) {
    return (
      <div className={styles.page}>
        <SectionTitle as="h1">Trang sức tại tiệm</SectionTitle>
        <p className={styles.lead}>Tiệm đang đưa trang sức lên đây. Nhắn Zalo để xem mẫu.</p>
        <div className={styles.none}>
          <AskZalo question="Tôi muốn xem mẫu trang sức" path="/san-pham">
            Nhắn Zalo xem mẫu
          </AskZalo>
        </div>
        {entrances}
      </div>
    );
  }

  const filtered = isFiltered(filters);
  const collection = collections.find(({ slug }) => slug === filters.collection);
  const found = applyFilters(products, filters, collection?.id);
  // Wedding pieces have a corner of their own; a collection out of season only shows while its link is open
  const occasions = collections.filter(
    ({ slug, id, builtin }) =>
      slug === filters.collection ||
      (slug !== "do-cuoi" &&
        (builtin || season.some((other) => other.id === id)) &&
        products.some(({ collectionIds }) => collectionIds.includes(id)))
  );
  const fresh = products.filter((product) => product.isNew && product.inStock).slice(0, 12);

  return (
    <div className={styles.page}>
      <SectionTitle as="h1">{collection?.name ?? "Trang sức tại tiệm"}</SectionTitle>
      <p className={styles.lead}>
        {collection?.intro || "Giá tính theo giá vàng tiệm đăng hôm nay. Xem tại đây, mua tại quầy."}
      </p>

      {!filtered && (
        <>
          {season.length > 0 && (
            <div className={styles.season}>
              {season.map((collection) => (
                <SeasonBanner
                  key={collection.id}
                  collection={collection}
                  products={products.filter(({ collectionIds }) => collectionIds.includes(collection.id))}
                />
              ))}
            </div>
          )}
          {entrances}
        </>
      )}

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
          {filtered ? `${found.items.length} món` : "Tất cả món"}
        </h2>
        <ProductFilters
          filters={filters}
          products={products}
          fields={["collection", "kind", "material", "audience", "band"]}
          collections={occasions}
        />
        <Results {...found} filters={filters} path="/san-pham" showcase={!filtered} />
      </section>
    </div>
  );
}

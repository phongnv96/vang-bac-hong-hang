import Link from "next/link";
import { AUDIENCES, KINDS, MATERIALS, PRICE_BANDS } from "@/configs/products";
import { filterHref, optionsIn, type Filters } from "@/lib/product-filters";
import type { Collection, PriceBand, PublicProduct } from "@/types/products";
import styles from "../products.module.css";

const BANDS: Record<PriceBand, string> = {
  "duoi-2": "Dưới 2 triệu",
  "2-5": "2 đến 5 triệu",
  "5-15": "5 đến 15 triệu",
  "tu-15": "Từ 15 triệu",
};

/** Links, so that every choice has an address to send on and works before any script has loaded. */
export function ProductFilters(props: { filters: Filters; products: PublicProduct[]; collection?: Collection }) {
  const { filters, products, collection } = props;
  const has = optionsIn(products);
  const priced = products.some((product) => product.from.price.kind !== "ask");

  const group = <K extends "kind" | "material" | "audience" | "band" | "collection">(
    label: string,
    key: K,
    choices: [NonNullable<Filters[K]>, string][]
  ) => {
    // A choice that is on stays in sight, or it could not be taken off
    if (choices.length < 2 && !filters[key]) return null;
    return (
      <div className={styles.filter} role="group" aria-label={label}>
        <span aria-hidden>{label}</span>
        {choices.map(([value, name]) => {
          const on = filters[key] === value;
          return (
            <Link key={value} href={filterHref(filters, { [key]: on ? undefined : value })} aria-current={on || undefined}>
              {name}
            </Link>
          );
        })}
      </div>
    );
  };

  return (
    <nav className={styles.filters} aria-label="Lọc trang sức">
      {collection && group("Bộ", "collection", [[collection.slug, `${collection.name} ×`]])}
      {group("Loại", "kind", has.kinds.map((kind) => [kind, KINDS[kind]]))}
      {group("Chất liệu", "material", has.materials.map((m) => [m, m === "vang" ? "Các loại vàng" : MATERIALS[m]]))}
      {group("Cho ai", "audience", has.audiences.map((audience) => [audience, AUDIENCES[audience]]))}
      {(priced || filters.band) &&
        group("Giá", "band", (Object.keys(PRICE_BANDS) as PriceBand[]).map((band) => [band, BANDS[band]]))}
      <div className={styles.filter}>
        <Link href={filterHref(filters, { inStock: !filters.inStock })} aria-current={filters.inStock || undefined}>
          Chỉ món còn hàng
        </Link>
      </div>
    </nav>
  );
}

import Link from "next/link";
import { AUDIENCES, KINDS, MATERIALS, PRICE_BANDS, WEIGHT_BANDS } from "@/configs/products";
import { WEIGHT_NAMES } from "@/lib/corners";
import { filterHref, optionsIn, type Filters } from "@/lib/product-filters";
import type { Audience, Collection, PriceBand, PublicProduct, WeightBand } from "@/types/products";
import styles from "../products.module.css";

const BANDS: Record<PriceBand, string> = {
  "duoi-2": "Dưới 2 triệu",
  "2-5": "2 đến 5 triệu",
  "5-15": "5 đến 15 triệu",
  "tu-15": "Từ 15 triệu",
};

type Field = "collection" | "weight" | "kind" | "material" | "audience" | "band";

interface ProductFiltersProps {
  filters: Filters;
  products: PublicProduct[];
  /** Which questions, in which order. */
  fields: Field[];
  path?: string;
  collections?: Collection[];
  audiences?: Audience[];
}

/** Links, so that every choice has an address to send on and works before any script has loaded. */
export function ProductFilters({
  filters,
  products,
  fields,
  path,
  collections = [],
  audiences = Object.keys(AUDIENCES) as Audience[],
}: ProductFiltersProps) {
  const has = optionsIn(products);
  // "Any gold" says nothing where everything is gold
  const materials = has.materials.filter((m) => m !== "vang" || has.materials.includes("bac") || has.materials.includes("khac"));

  const group = <K extends Field>(label: string, key: K, choices: [NonNullable<Filters[K]>, string][], fewest = 2) => {
    // A choice that is on stays in sight, or it could not be taken off
    if (choices.length < fewest && !filters[key]) return null;
    return (
      <div key={key} className={styles.filter} role="group" aria-label={label}>
        <span aria-hidden>{label}</span>
        {choices.map(([value, name]) => {
          const on = filters[key] === value;
          return (
            <Link key={value} href={filterHref(filters, { [key]: on ? undefined : value }, path)} aria-current={on || undefined}>
              {name}
            </Link>
          );
        })}
      </div>
    );
  };

  const groups: Record<Field, () => React.ReactNode> = {
    collection: () => group("Dịp", "collection", collections.map(({ slug, name }) => [slug, name]), 1),
    weight: () =>
      (filters.weight || products.some((p) => p.sizes.some((size) => size.weight !== null))) &&
      group("Số chỉ", "weight", (Object.keys(WEIGHT_BANDS) as WeightBand[]).map((band) => [band, WEIGHT_NAMES[band]])),
    kind: () => group("Loại", "kind", has.kinds.map((kind) => [kind, KINDS[kind]])),
    material: () => group("Chất liệu", "material", materials.map((m) => [m, m === "vang" ? "Các loại vàng" : MATERIALS[m]])),
    audience: () =>
      group("Cho ai", "audience", audiences.filter((a) => has.audiences.includes(a)).map((audience) => [audience, AUDIENCES[audience]])),
    band: () =>
      (filters.band || products.some((product) => product.from.price.kind !== "ask")) &&
      group("Giá", "band", (Object.keys(PRICE_BANDS) as PriceBand[]).map((band) => [band, BANDS[band]])),
  };

  return (
    <nav className={styles.filters} aria-label="Lọc trang sức">
      {fields.map((field) => groups[field]())}
      <div className={styles.filter}>
        <Link href={filterHref(filters, { inStock: !filters.inStock }, path)} aria-current={filters.inStock || undefined}>
          Chỉ món còn hàng
        </Link>
      </div>
    </nav>
  );
}

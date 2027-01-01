import type { CSSProperties } from "react";
import Link from "next/link";
import { AUDIENCES_OF, answerOf, CORNER_FIELDS, cornerPath, groupsOf, type CornerId } from "@/lib/corners";
import { applyFilters, isFiltered, type Filters } from "@/lib/product-filters";
import type { PublicProduct } from "@/types/products";
import { AskZalo } from "../components/ask-zalo";
import { CornerHead } from "../components/corner-head";
import { ProductCard } from "../components/product-card";
import { ProductFilters } from "../components/product-filters";
import { Results } from "../components/results";
import corner from "../corners.module.css";
import styles from "../products.module.css";

const IN_GROUP = 8;

interface CornerProps {
  id: CornerId;
  name: string;
  intro?: string;
  pieces: PublicProduct[]; // all of this corner, newest first
  filters: Filters; // of this corner only
  /** Where the same is found in the other metal. */
  babyElsewhere?: { label: string; href: string };
}

export function CornerContainer({ id, name, intro, pieces, filters, babyElsewhere }: CornerProps) {
  const path = cornerPath(id);
  const filtered = isFiltered(filters);
  const found = applyFilters(pieces, filters);
  const baby = babyElsewhere && (
    <Link href={babyElsewhere.href} className={corner.more}>
      {babyElsewhere.label}
    </Link>
  );

  return (
    <div className={styles.page}>
      <CornerHead id={id} name={name} intro={intro} answer={answerOf(id, found.items, { filters })} />
      {!pieces.length ? (
        <div className={styles.none}>
          <p>Tiệm đang đưa {name.toLowerCase()} lên đây. Nhắn Zalo để xem mẫu và hỏi giá.</p>
          <AskZalo question={`Tôi muốn xem mẫu ${name.toLowerCase()}`} path={path}>
            Nhắn Zalo xem mẫu
          </AskZalo>
        </div>
      ) : (
        <>
          <ProductFilters filters={filters} products={pieces} fields={CORNER_FIELDS[id]} path={path} audiences={AUDIENCES_OF[id]} />
          {filtered ? (
            <section aria-label={`${found.items.length} món`}>
              <Results {...found} filters={filters} path={path} />
              {filters.audience === "tre-em" && baby}
            </section>
          ) : (
            <div className={corner.groups}>
            {groupsOf(id, found.items).map(({ key, name: group, items, href }) => (
              <section
                key={key}
                className={corner.group}
                style={{ "--few": Math.min(items.length, 2), "--many": Math.min(items.length, 4) } as CSSProperties}
                aria-labelledby={`nhom-${key}`}
              >
                <div className={corner.groupHead}>
                  <h2 id={`nhom-${key}`}>{group}</h2>
                  {items.length > IN_GROUP && (
                    <Link href={href} className={corner.more}>
                      Xem cả {items.length} món
                    </Link>
                  )}
                </div>
                <div className={corner.shelf}>
                  {items.slice(0, IN_GROUP).map((product) => (
                    <ProductCard key={product.id} product={product} />
                  ))}
                </div>
                {key === "tre-em" && baby}
              </section>
            ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}


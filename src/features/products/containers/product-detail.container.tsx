import Link from "next/link";
import { AUDIENCES, KINDS } from "@/configs/products";
import { formatCode } from "@/lib/product-pricing";
import type { PublicProduct } from "@/types/products";
import { materialName, ProductCard } from "../components/product-card";
import { ProductGallery } from "../components/product-gallery";
import { ProductOffer } from "../components/product-offer";
import styles from "../products.module.css";

export function ProductDetailContainer({ product, similar }: { product: PublicProduct; similar: PublicProduct[] }) {
  const facts = [
    ["Mã món", formatCode(product.code)],
    ["Loại", KINDS[product.kind]],
    ["Chất liệu", materialName(product)],
    ["Dành cho", product.audiences.map((audience) => AUDIENCES[audience]).join(", ")],
    ["Đá", product.stone],
  ].filter(([, value]) => value);

  return (
    <div className={styles.page}>
      <Link href="/san-pham" className={styles.back}>
        Về danh sách trang sức
      </Link>
      <div className={styles.detail}>
        <ProductGallery images={product.images} name={product.name} inStock={product.inStock} />
        <div>
          <h1 className={styles.title}>{product.name}</h1>
          <ProductOffer product={product} />
          <dl className={styles.facts}>
            {facts.map(([name, value]) => (
              <div key={name}>
                <dt>{name}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
          {product.description && <p className={styles.description}>{product.description}</p>}
        </div>
      </div>
      {similar.length > 0 && (
        <section aria-labelledby="cung-loai">
          <h2 id="cung-loai" className={styles.subtitle}>
            {KINDS[product.kind]} khác tại tiệm
          </h2>
          <div className={styles.grid}>
            {similar.map((other) => (
              <ProductCard key={other.id} product={other} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

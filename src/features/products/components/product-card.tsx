import Image from "next/image";
import Link from "next/link";
import { MATERIALS } from "@/configs/products";
import { formatCode, weightText } from "@/lib/product-pricing";
import { cn } from "@/lib/utils";
import type { PublicProduct } from "@/types/products";
import styles from "../products.module.css";
import { PriceText } from "./price-text";

export const materialName = (product: PublicProduct) =>
  (product.material === "khac" && product.materialNote) || MATERIALS[product.material];

export function ProductCard({ product, large = false }: { product: PublicProduct; large?: boolean }) {
  const { sizes } = product;
  const weight = weightText(product);
  // What a parent asks first
  const fits = product.audiences.includes("tre-em") ? sizes.flatMap(({ inStock, label }) => (inStock && label ? label : [])) : [];
  const several = !weight && !fits.length && sizes.length > 1 && `${sizes.length} cỡ`;
  return (
    <Link
      href={`/san-pham/${formatCode(product.code)}`}
      className={cn(styles.card, large && styles.large, !product.inStock && styles.gone)}
    >
      <span className={styles.frame}>
        <Image
          src={product.images[0]}
          alt=""
          fill
          sizes={large ? "(min-width: 860px) 64vw, 100vw" : "(min-width: 860px) 32vw, 50vw"}
        />
        {product.isNew && <span className={styles.fresh}>Mới về</span>}
        <span className={styles.stock}>{product.inStock ? "Còn hàng" : "Hết hàng"}</span>
      </span>
      <span className={styles.name}>{product.name}</span>
      <span className={styles.material}>{[materialName(product), several].filter(Boolean).join(", ")}</span>
      {fits.length > 0 && <span className={styles.material}>Cỡ: {fits.join(", ")}</span>}
      {weight && <span className={styles.weight}>{weight}</span>}
      <PriceText from={product.from} />
    </Link>
  );
}

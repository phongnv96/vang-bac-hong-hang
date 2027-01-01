"use client";

import { useState } from "react";
import { BrandIcon } from "@/components/brand/brand-icon";
import { MAP_URL, SHOP_PHONE } from "@/configs/contact";
import { formatCode, formatWeight } from "@/lib/product-pricing";
import type { PublicProduct, PublicSize } from "@/types/products";
import styles from "../products.module.css";
import { AskZalo } from "./ask-zalo";
import { PriceSheet } from "./price-sheet";

const total = ({ price }: PublicSize) => (price.kind === "ask" ? Infinity : price.total);

/** Size, price and what to do next: the parts that change with the chosen size. */
export function ProductOffer({ product }: { product: PublicProduct }) {
  const { sizes } = product;
  const [chosen, setChosen] = useState(
    () => sizes.toSorted((a, b) => Number(b.inStock) - Number(a.inStock) || total(a) - total(b))[0].id
  );
  const size = sizes.find(({ id }) => id === chosen) ?? sizes[0];
  const code = formatCode(product.code);
  const about = `${code}, ${product.name}${size.label ? `, cỡ ${size.label}` : ""}`;

  return (
    <div className={styles.offer}>
      {sizes.length > 1 && (
        <fieldset className={styles.sizes}>
          <legend>Chọn cỡ</legend>
          {sizes.map(({ id, label, inStock }) => (
            <label key={id}>
              <input type="radio" name="co" checked={id === size.id} onChange={() => setChosen(id)} />
              <span>
                {label}
                {!inStock && <small>hết</small>}
              </span>
            </label>
          ))}
        </fieldset>
      )}
      <div aria-live="polite">
        <p className={styles.availability}>
          {size.inStock ? "Còn hàng tại tiệm." : "Hết hàng, tiệm có thợ nhận làm món tương tự."}
        </p>
        {size.weight !== null && <p className={styles.weight}>{formatWeight(size.weight)}</p>}
        <PriceSheet product={product} size={size} />
      </div>
      <div className={styles.actions}>
        <AskZalo question={size.inStock ? `Tôi hỏi món ${about}` : `Tôi muốn đặt món giống ${about}`} path={`/san-pham/${code}`}>
          {size.inStock ? "Nhắn Zalo hỏi món này" : "Hỏi đặt món tương tự"}
        </AskZalo>
        <a href={`tel:${SHOP_PHONE}`} className={styles.secondary}>
          <BrandIcon name="phone" />
          Gọi tiệm
        </a>
        <a href={MAP_URL} target="_blank" rel="noopener noreferrer" className={styles.secondary}>
          <BrandIcon name="place" />
          Đường tới tiệm
        </a>
      </div>
    </div>
  );
}

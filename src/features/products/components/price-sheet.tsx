import { formatVND } from "@/lib/utils";
import type { PublicProduct, PublicSize } from "@/types/products";
import styles from "../products.module.css";

/** The price of a piece as a whole. What of it is labour stays with the shop. */
export function PriceSheet({ product, size }: { product: PublicProduct; size: PublicSize }) {
  const { price } = size;
  if (price.kind === "ask") {
    return (
      <p className={styles.sheetNote}>
        {product.pricing === "weight" ? "Tiệm chưa đăng giá hôm nay." : "Món này tiệm báo giá riêng."} Nhắn Zalo hỏi giá.
      </p>
    );
  }
  return (
    <div className={styles.sheet}>
      <p className={styles.sum}>
        <span>{price.kind === "weight" ? "Khoảng" : "Giá"}</span>
        <strong>{`${formatVND(price.total)}\u00a0đ`}</strong>
      </p>
      {price.kind === "weight" && <p>Giá trọn món, tính theo giá vàng tiệm đăng hôm nay. Có thể đổi trong ngày, gọi tiệm để chốt giá.</p>}
    </div>
  );
}

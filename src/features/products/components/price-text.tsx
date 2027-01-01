import { formatVND } from "@/lib/utils";
import type { PublicProduct } from "@/types/products";
import styles from "../products.module.css";

export function PriceText({ from: { price, several } }: Pick<PublicProduct, "from">) {
  if (price.kind === "ask") return <span className={styles.price}>Nhắn Zalo hỏi giá</span>;
  return (
    <span className={styles.price}>
      {several ? "Từ " : price.kind === "weight" ? "Khoảng " : ""}
      {`${formatVND(price.total)}\u00a0đ`}
      {price.kind === "weight" && (
        <small>theo giá vàng hôm nay</small>
      )}
    </span>
  );
}

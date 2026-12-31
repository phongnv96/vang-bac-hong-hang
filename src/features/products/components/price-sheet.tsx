import { formatWeight } from "@/lib/product-pricing";
import { formatVND } from "@/lib/utils";
import type { PublicProduct, PublicSize } from "@/types/products";
import styles from "../products.module.css";
import { materialName } from "./product-card";

/** The price as the counter would write it down: gold and labour apart. */
export function PriceSheet({ product, size }: { product: PublicProduct; size: PublicSize }) {
  const { price, weight } = size;
  if (price.kind === "ask") {
    return (
      <p className={styles.sheetNote}>
        {product.pricing === "weight" ? "Tiệm chưa đăng giá hôm nay." : "Món này tiệm báo giá riêng."} Nhắn Zalo hỏi giá.
      </p>
    );
  }
  return (
    <table className={styles.sheet}>
      <caption className="sr-only">Cách tính giá</caption>
      <tbody>
        {price.kind === "weight" && (
          <>
            <tr>
              <th scope="row">{materialName(product)}, giá bán hôm nay 1 chỉ</th>
              <td>{formatVND(price.perChi)}</td>
            </tr>
            <tr>
              <th scope="row">Tiền vàng, {formatWeight(weight!)}</th>
              <td>{formatVND(price.gold)}</td>
            </tr>
            <tr>
              <th scope="row">Tiền công</th>
              <td>{formatVND(price.labour)}</td>
            </tr>
          </>
        )}
        <tr>
          <th scope="row">{price.kind === "weight" ? "Khoảng" : "Giá"}</th>
          <td>{formatVND(price.total)} đ</td>
        </tr>
      </tbody>
    </table>
  );
}

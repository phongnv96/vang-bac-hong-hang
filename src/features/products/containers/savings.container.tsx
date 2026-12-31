import Link from "next/link";
import { BrandIcon } from "@/components/brand/brand-icon";
import { SHOP_PHONE } from "@/configs/contact";
import { answerOf, CORNER_NAMES, cornerPath, savings, SAVINGS } from "@/lib/corners";
import { getCalendarDateString } from "@/lib/prices-date";
import { formatVND } from "@/lib/utils";
import type { PriceRow } from "@/types/prices";
import type { PublicProduct } from "@/types/products";
import { AskZalo } from "../components/ask-zalo";
import { CornerHead } from "../components/corner-head";
import { ProductCard } from "../components/product-card";
import corner from "../corners.module.css";
import styles from "../products.module.css";

const times = (price: number | null, n: number) => (price ? formatVND(price * n) : "—");

/** Plain rings are bought by weight and for their price. `rings`: those the shop has posted. */
export function SavingsContainer({ board, rings }: { board: PriceRow[]; rings: PublicProduct[] }) {
  const { buy, sell } = savings(board);
  const [, month, day] = getCalendarDateString().split("-");
  const answer = answerOf("tich-tru", rings, { sell });
  // With its date: this page may stay open overnight
  if (sell) answer.note = `giá tiệm đăng ngày ${day}/${month}`;
  return (
    <div className={styles.page}>
      <CornerHead id="tich-tru" name={CORNER_NAMES["tich-tru"]} answer={answer} />
      <div id="bang-tinh" className={corner.savings}>
        {buy || sell ? (
          <>
            <table>
              <caption className="sr-only">
                Nhẫn Tròn, giá tiệm đăng ngày {day}/{month}
              </caption>
              <thead>
                <tr>
                  <th scope="col">Nhẫn Tròn</th>
                  <th scope="col">Mua hết bao nhiêu?</th>
                  <th scope="col">Bán lại được bao nhiêu?</th>
                </tr>
              </thead>
              <tbody>
                {SAVINGS.map((n) => (
                  <tr key={n}>
                    <th scope="row">
                      {n === 10 ? (
                        <>
                          1 cây <small>(10 chỉ)</small>
                        </>
                      ) : (
                        `${n} chỉ`
                      )}
                    </th>
                    <td>{times(sell, n)}</td>
                    <td>{times(buy, n)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p>
              Đồng Việt Nam, giá vàng tính theo chỉ tại tiệm ngày {day}/{month}. Giá trọn một món có thể khác, và giá có thể đổi trong ngày:
              gọi tiệm để chốt giá.
            </p>
          </>
        ) : (
          <p className={styles.sheetNote}>Tiệm chưa đăng giá Nhẫn Tròn hôm nay. Gọi tiệm để hỏi giá ngay.</p>
        )}
        <div className={corner.actions}>
          <AskZalo question="Tôi muốn hỏi giá vàng tích trữ" path={cornerPath("tich-tru")}>
            Nhắn Zalo hỏi giá
          </AskZalo>
          <a href={`tel:${SHOP_PHONE}`} className={styles.secondary}>
            <BrandIcon name="phone" />
            Gọi {SHOP_PHONE}
          </a>
          <Link href="/dang-nhap" className={styles.secondary}>
            <BrandIcon name="ledger" />
            Mở sổ tích lũy
          </Link>
        </div>
      </div>
      {rings.length > 0 && (
        <section className={corner.group} aria-labelledby="nhan-tron">
          <div className={corner.groupHead}>
            <h2 id="nhan-tron">Nhẫn tròn tại tiệm</h2>
          </div>
          <div className={styles.grid}>
            {rings.map((ring) => (
              <ProductCard key={ring.id} product={ring} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

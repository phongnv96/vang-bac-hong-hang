"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { BrandIcon } from "@/components/brand/brand-icon";
import { Nib } from "@/components/brand/nib";
import { SectionTitle } from "@/components/brand/section-title";
import { usePrices } from "@/features/price-board/hooks";
import { SHOP_PHONE } from "@/configs/contact";
import { boardKey } from "@/lib/prices";
import { formatVND } from "@/lib/utils";
import styles from "./home.module.css";

/** `pricedBy`: the key of the board that the rest of the page was made with. */
export function HomePrices({ pricedBy }: { pricedBy: string }) {
  const prices = usePrices();
  const blank = useRef(prices); // before the first answer
  const router = useRouter();
  // The board looks up the price again and again. When it finds another one, or a new day, the pieces below follow.
  useEffect(() => {
    if (prices !== blank.current && boardKey(prices) !== pricedBy) router.refresh();
  }, [prices, pricedBy, router]);
  const posted = prices.some((row) => row.buy || row.sell);

  return (
    <div className={styles.board}>
      {[0, 1, 2, 3].map((corner) => (
        <svg key={corner} viewBox="0 0 90 90" className={styles.corner} aria-hidden>
          <Nib>
            <path d="M3 90C3 54 2 34 15 21c9-9 22-6 20 4-2 8-14 6-13-2C24 8 48 3 90 3" />
          </Nib>
        </svg>
      ))}
      <div className={styles.boardHead}>
        <SectionTitle>Giá hôm nay</SectionTitle>
      </div>
      {posted ? (
        <table className={styles.prices}>
          <thead>
            <tr>
              <th scope="col">Mua vào</th>
              <th scope="col">
                <span className="sr-only">Loại</span>
              </th>
              <th scope="col">Bán ra</th>
            </tr>
          </thead>
          <tbody>
            {prices.map((row) => (
              <tr key={row.name}>
                <td>{formatVND(row.buy)}</td>
                <th scope="row">{row.name}</th>
                <td>{formatVND(row.sell)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <ul className={styles.unposted}>
          {prices.map((row) => (
            <li key={row.name}>{row.name}</li>
          ))}
        </ul>
      )}
      <div className={styles.boardFoot}>
        <p>
          {posted
            ? "Đồng Việt Nam, giá tại tiệm. Giá có thể đổi trong ngày, gọi tiệm để chốt giá."
            : "Tiệm chưa đăng giá hôm nay. Gọi để hỏi giá ngay."}
        </p>
        <div className={styles.actions}>
          <a href={`tel:${SHOP_PHONE}`} className={styles.primary}>
            <BrandIcon name="phone" />
            Gọi {SHOP_PHONE}
          </a>
          <Link href="/bang-gia-vang" className={styles.secondary}>
            Xem toàn màn hình
          </Link>
        </div>
      </div>
    </div>
  );
}

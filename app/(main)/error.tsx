"use client";

import { BrandIcon } from "@/components/brand/brand-icon";
import { SHOP_PHONE, ZALO_URL } from "@/configs/contact";
import styles from "@/features/products/products.module.css";

/** The shop's data could not be read. Says so, and not that there are no pieces or no price. */
export default function ShopError() {
  return (
    <div className={styles.page}>
      <h1 className={styles.title}>Trang đang không tải được</h1>
      <p className={styles.lead}>Lỗi ở phía trang web, không phải máy của bạn. Bạn thử lại, hoặc gọi, nhắn Zalo để hỏi tiệm ngay.</p>
      <div className={styles.none}>
        <a href={`tel:${SHOP_PHONE}`} className={styles.primary}>
          <BrandIcon name="phone" />
          Gọi {SHOP_PHONE}
        </a>
        <a href={ZALO_URL} target="_blank" rel="noopener noreferrer" className={styles.secondary}>
          <BrandIcon name="chat" />
          Nhắn Zalo
        </a>
        <button type="button" onClick={() => window.location.reload()} className={styles.secondary}>
          Thử lại
        </button>
      </div>
    </div>
  );
}

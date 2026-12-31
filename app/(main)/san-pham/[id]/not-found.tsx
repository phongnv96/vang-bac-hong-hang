import Link from "next/link";
import { SectionTitle } from "@/components/brand/section-title";
import styles from "@/features/products/products.module.css";

export default function ProductNotFound() {
  return (
    <div className={styles.page}>
      <SectionTitle as="h1">Món này không còn trưng bày</SectionTitle>
      <p className={styles.lead}>Có thể món đã bán hoặc tiệm đã cất đi. Bạn xem các món khác nhé.</p>
      <Link href="/san-pham" className={styles.primary}>
        Xem trang sức tại tiệm
      </Link>
    </div>
  );
}

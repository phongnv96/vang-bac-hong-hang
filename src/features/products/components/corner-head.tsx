import Image from "next/image";
import { SectionTitle } from "@/components/brand/section-title";
import type { Answer, CornerId } from "@/lib/corners";
import { CORNER_ART } from "../corner-art";
import styles from "../corners.module.css";

/** The top of a corner: the question of its door again, with the answer. */
export function CornerHead({ id, name, answer, intro }: { id: CornerId; name: string; answer: Answer; intro?: string }) {
  return (
    <div className={styles.head} data-corner={id}>
      <div>
        <SectionTitle as="h1">{name}</SectionTitle>
        <p className={styles.headQuestion}>{answer.question}</p>
        <p className={styles.headAnswer}>
          {answer.answer} {answer.note && <span className={styles.aside}>{answer.note}</span>}
        </p>
        {intro && <p className={styles.intro}>{intro}</p>}
      </div>
      <span className={styles.art}>
        <Image src={CORNER_ART[id]} alt="" fill priority sizes="13rem" />
        <span className={styles.illustration}>Hình minh họa</span>
      </span>
    </div>
  );
}

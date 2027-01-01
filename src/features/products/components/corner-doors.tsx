import Image from "next/image";
import Link from "next/link";
import { SectionTitle } from "@/components/brand/section-title";
import { cornerPath, type Door } from "@/lib/corners";
import { CORNER_ART } from "../corner-art";
import styles from "../corners.module.css";

/** What people come in asking, and what the shop says back. */
export function CornerDoors({ doors }: { doors: Door[] }) {
  return (
    <section className={styles.doors} aria-label="Bạn hỏi, tiệm trả lời">
      <div className={styles.doorsHead}>
        <SectionTitle>Bạn hỏi, tiệm trả lời</SectionTitle>
      </div>
      <div className={styles.row}>
        {doors.map(({ id, name, question, answer, note, choices }) => (
          <div key={id} className={styles.door} data-corner={id}>
            <Link href={cornerPath(id)} className={styles.way}>
              <span className={styles.art}>
                <Image src={CORNER_ART[id]} alt="" fill sizes="(min-width: 860px) 11rem, 6.5rem" />
              </span>
              <h3 className={`heading ${styles.doorName}`}>{name}</h3>
              <span className={styles.question}>{question}</span>
              <span className={styles.answer}>{answer}</span>
              {note && <span className={styles.aside}>{note}</span>}
            </Link>
            {choices.length > 0 && (
              <ul className={styles.choices} aria-label={`Chọn nhanh trong ${name}`}>
                {choices.map(({ label, href }) => (
                  <li key={href}>
                    <Link href={href}>{label}</Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        ))}
      </div>
      <p className={styles.illustration}>Hình minh họa</p>
    </section>
  );
}

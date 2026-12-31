"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { SectionTitle } from "@/components/brand/section-title";
import { PriceText } from "@/features/products/components/price-text";
import type { PublicProduct } from "@/types/products";
import styles from "./display-case.module.css";

export interface CasePiece {
  href: string;
  name: string;
  image: string;
  weight: string | null;
  from: PublicProduct["from"];
}

/** The pieces the owner puts forward: one held up large, the others in a row beside it. On a phone they are swiped. */
export function DisplayCase({ pieces }: { pieces: CasePiece[] }) {
  // The one before stays underneath while the next is uncovered
  const [{ shown, before }, setHeld] = useState({ shown: 0, before: 0 });
  const hold = (i: number) => setHeld((held) => (held.shown === i ? held : { shown: i, before: held.shown }));

  return (
    <section className={styles.case} aria-label="Món đang bày tại tiệm">
      {/* Repeats the row that is pointed at: for the eye only */}
      <Link href={pieces[shown].href} className={styles.stage} data-moved={shown !== before || undefined} tabIndex={-1} aria-hidden>
        {pieces.map(({ href, image }, i) => (
          <span key={href} className={styles.photo} data-place={i === shown ? "shown" : i === before ? "before" : undefined}>
            <Image src={image} alt="" fill sizes="(min-width: 860px) 56vw, 1px" />
          </span>
        ))}
      </Link>
      <div className={styles.side}>
        <SectionTitle>Đang bày trong tủ</SectionTitle>
        <p className={styles.lead}>Ưng món nào thì nhắn Zalo hỏi giá và cỡ, rồi ghé tiệm thử.</p>
        <ul className={styles.row}>
          {pieces.map(({ href, name, image, weight, from }, i) => (
            <li key={href}>
              <Link
                href={href}
                className={styles.piece}
                data-held={i === shown || undefined}
                onPointerEnter={(event) => event.pointerType === "mouse" && hold(i)}
                onFocus={() => hold(i)}
              >
                <span className={styles.thumb}>
                  <Image src={image} alt="" fill sizes="(min-width: 860px) 6rem, 78vw" />
                </span>
                <span className={styles.name}>{name}</span>
                {weight && <span className={styles.weight}>{weight}</span>}
                <span className={styles.price}>
                  <PriceText from={from} />
                </span>
              </Link>
            </li>
          ))}
        </ul>
        <Link href="/san-pham" className={styles.all}>
          Xem tất cả trang sức
        </Link>
      </div>
    </section>
  );
}

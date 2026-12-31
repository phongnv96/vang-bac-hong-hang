"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { SectionTitle } from "@/components/brand/section-title";
import { KINDS } from "@/configs/products";
import { PriceText } from "@/features/products/components/price-text";
import type { Kind, PublicProduct } from "@/types/products";
import styles from "./tray.module.css";

export interface TrayProps {
  pieces: {
    href: string;
    name: string;
    images: string[];
    kind: Kind;
    weight: string | null;
    from: PublicProduct["from"];
    facts: string[][]; // name and value
  }[];
  kinds: { kind: Kind; count: number }[];
  count: number;
}

/** A jeweller's tray as it is laid on the counter: many small pieces at once. Pointing at a kind leaves only its pieces lit, pointing at a piece brings up its label. */
export function Tray({ pieces, kinds, count }: TrayProps) {
  const [lit, setLit] = useState<Kind | null>(null);
  const [held, setHeld] = useState(""); // its photographs are only fetched once it is pointed at

  return (
    <section className={styles.counter} aria-label="Nhiều mẫu để chọn">
      <div className={styles.words}>
        <SectionTitle>Nhiều&nbsp;mẫu để&nbsp;chọn</SectionTitle>
        <p className={styles.lead}>{count} mẫu đang có tại tiệm. Bấm vào một món để xem kỹ, hoặc chọn theo loại.</p>
      </div>

      <div className={styles.side}>
        <ul className={styles.tray}>
          {pieces.map((piece) => (
            <li key={piece.href} data-off={(lit && piece.kind !== lit) || undefined}>
              <Link
                href={piece.href}
                aria-label={piece.name}
                aria-describedby={`the-${piece.href}`}
                onPointerEnter={(event) => event.pointerType === "mouse" && setHeld(piece.href)}
                onFocus={() => setHeld(piece.href)}
              >
                <Image src={piece.images[0]} alt="" fill sizes="(min-width: 860px) 16vw, 32vw" />
              </Link>
              <div id={`the-${piece.href}`} className={styles.label}>
                <div className={styles.photos}>
                  {held === piece.href &&
                    piece.images.map((src) => (
                      <span key={src}>
                        <Image src={src} alt="" fill sizes="22rem" />
                      </span>
                    ))}
                </div>
                <div>
                  <p className={styles.name}>{piece.name}</p>
                  {piece.weight && <p className={styles.weight}>{piece.weight}</p>}
                  <dl>
                    {piece.facts.map(([fact, value]) => (
                      <div key={fact}>
                        <dt>{fact}</dt>
                        <dd>{value}</dd>
                      </div>
                    ))}
                  </dl>
                  <PriceText from={piece.from} />
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>

      <div className={styles.kinds}>
        <ul>
          {kinds.map(({ kind, count }) => (
            <li key={kind}>
              <Link
                href={`/san-pham?loai=${kind}`}
                onPointerEnter={(event) => event.pointerType === "mouse" && setLit(kind)}
                onPointerLeave={() => setLit(null)}
                onFocus={() => setLit(kind)}
                onBlur={() => setLit(null)}
              >
                <span>{KINDS[kind]}</span>
                <span>{count} mẫu</span>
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

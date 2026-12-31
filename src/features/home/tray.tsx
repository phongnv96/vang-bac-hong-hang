"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { SectionTitle } from "@/components/brand/section-title";
import { KINDS } from "@/configs/products";
import type { Kind } from "@/types/products";
import styles from "./tray.module.css";

export interface TrayProps {
  pieces: { href: string; name: string; image: string; kind: Kind }[];
  kinds: { kind: Kind; count: number }[];
  count: number;
}

/** A jeweller's tray as it is laid on the counter: many small pieces at once. Pointing at a kind leaves only its pieces lit. */
export function Tray({ pieces, kinds, count }: TrayProps) {
  const [lit, setLit] = useState<Kind | null>(null);
  const [name, setName] = useState("");

  return (
    <section className={styles.counter} aria-label="Nhiều mẫu để chọn">
      <div className={styles.words}>
        <SectionTitle>Nhiều&nbsp;mẫu để&nbsp;chọn</SectionTitle>
        <p className={styles.lead}>{count} mẫu đang có tại tiệm. Bấm vào một món để xem kỹ, hoặc chọn theo loại.</p>
      </div>

      <div className={styles.side}>
        <ul className={styles.tray} data-size={pieces.length} data-lit={lit ?? undefined}>
          {pieces.map((piece) => (
            <li key={piece.href} data-off={(lit && piece.kind !== lit) || undefined}>
              <Link
                href={piece.href}
                aria-label={piece.name}
                onPointerEnter={() => setName(piece.name)}
                onPointerLeave={() => setName("")}
                onFocus={() => setName(piece.name)}
                onBlur={() => setName("")}
              >
                <Image src={piece.image} alt="" fill sizes="(min-width: 860px) 9rem, 24vw" />
              </Link>
            </li>
          ))}
        </ul>
        {/* The link says it to a screen reader */}
        <p className={styles.named} aria-hidden>
          {name}
        </p>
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

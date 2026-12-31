"use client";

import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { GiltFrame } from "@/components/brand/gilt-frame";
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

const ROW = 6; // slots, on the screens wide enough for the closer look

/** A jeweller's tray as it is laid on the counter: many small pieces at once. Pointing at a kind leaves only its pieces lit,
 * pointing at a piece brings it up beside, where the mouse can follow. */
export function Tray({ pieces, kinds, count }: TrayProps) {
  const [lit, setLit] = useState<Kind | null>(null);
  const [look, setLook] = useState({ at: -1, half: 0, times: 0 }); // stays when closed, to fade out with its contents
  const [open, setOpen] = useState(false);
  const bed = useRef<HTMLDivElement>(null);
  const timer = useRef(0);
  const entered = useRef(false); // a slot that is uncovered under a resting mouse is not pointed at: only one the mouse moves on
  const piece = pieces[look.at];

  const stay = () => window.clearTimeout(timer.current);
  const soon = (act: () => void) => {
    stay();
    timer.current = window.setTimeout(act, 120);
  };
  const show = (at: number) => {
    stay();
    const half = at % ROW < ROW / 2 ? 0 : 1;
    // A frame that is already open on that side stays, only what is in it changes
    setLook((last) => ({ at, half, times: open && last.half === half ? last.times : last.times + 1 }));
    setOpen(true);
  };

  useEffect(() => {
    if (!open) return;
    const close = (event: KeyboardEvent) => event.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", close);
    return () => document.removeEventListener("keydown", close);
  }, [open]);

  /** Where in the picture the mouse is, for the light over the large one. */
  function follow({ clientX, clientY, currentTarget }: PointerEvent<HTMLElement>) {
    const { left, top, width, height } = currentTarget.getBoundingClientRect();
    bed.current?.style.setProperty("--x", ((clientX - left) / width).toFixed(3));
    bed.current?.style.setProperty("--y", ((clientY - top) / height).toFixed(3));
  }

  return (
    <section className={styles.counter} aria-label="Nhiều mẫu để chọn">
      <div className={styles.words}>
        <SectionTitle>Nhiều&nbsp;mẫu để&nbsp;chọn</SectionTitle>
        <p className={styles.lead}>{count} mẫu đang có tại tiệm. Bấm vào một món để xem kỹ, hoặc chọn theo loại.</p>
      </div>

      <GiltFrame className={styles.side}>
        <div
          ref={bed}
          className={styles.bed}
          onPointerLeave={() => soon(() => setOpen(false))}
          onBlur={(event) => !event.currentTarget.contains(event.relatedTarget) && setOpen(false)}
        >
          <ul className={styles.tray}>
            {pieces.map(({ href, name, images, kind }, at) => (
              <li
                key={href}
                data-off={(lit && kind !== lit) || undefined}
                data-held={(open && at === look.at) || undefined}
              >
                <Link
                  href={href}
                  aria-label={name}
                  aria-describedby={open && at === look.at ? "closer-look" : undefined}
                  onPointerEnter={() => (entered.current = true)}
                  onPointerMove={(event) => {
                    follow(event);
                    if (entered.current && event.pointerType === "mouse") soon(() => show(at));
                    entered.current = false;
                  }}
                  onFocus={(event) => event.currentTarget.matches(":focus-visible") && show(at)}
                >
                  <Image src={images[0]} alt="" fill sizes="(min-width: 860px) 16vw, 32vw" />
                </Link>
              </li>
            ))}
          </ul>
          {piece && (
            <GiltFrame
              key={look.times}
              id="closer-look"
              className={styles.look}
              data-open={open || undefined}
              data-half={look.half}
              data-low={(look.at >= ROW && pieces.length > 2 * ROW) || undefined}
              style={{ "--first": look.half ? (look.at % ROW) - ROW / 2 : (look.at % ROW) + 1 } as CSSProperties}
              tabIndex={-1} // a click on its words keeps the focus in the tray
              onPointerEnter={stay}
            >
              <CloserLook key={piece.href} piece={piece} follow={follow} />
            </GiltFrame>
          )}
        </div>
      </GiltFrame>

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

function CloserLook({ piece, follow }: { piece: TrayProps["pieces"][number]; follow: (event: PointerEvent<HTMLElement>) => void }) {
  const [shown, setShown] = useState(0);

  // The slot is the link for the keyboard: these are only for the mouse
  return (
    <>
      <Link href={piece.href} className={styles.photos} tabIndex={-1} aria-hidden>
        <span onPointerMove={follow}>
          {piece.images.map((src, i) => (
            <Image key={src} src={src} alt="" fill sizes="22rem" data-shown={i === shown || undefined} />
          ))}
        </span>
        {piece.images.length > 1 &&
          piece.images.map((src, i) => (
            <span key={src} data-shown={i === shown || undefined} onPointerEnter={() => setShown(i)}>
              <Image src={src} alt="" fill sizes="22rem" />
            </span>
          ))}
      </Link>
      <div className={styles.facts}>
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
        <Link href={piece.href} className={styles.open} tabIndex={-1} aria-hidden>
          Xem món này
        </Link>
      </div>
    </>
  );
}

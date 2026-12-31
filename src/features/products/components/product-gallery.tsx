"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import styles from "../products.module.css";

/** Swiped with the browser's own scrolling; the small pictures and the arrow keys go to the same places. */
export function ProductGallery({ images, name, inStock }: { images: string[]; name: string; inStock: boolean }) {
  const strip = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(0);
  const [large, setLarge] = useState(false);
  const label = (i: number) => (images.length > 1 ? `${name}, ảnh ${i + 1} trên ${images.length}` : name);

  const goTo = (i: number) => {
    const at = Math.max(0, Math.min(images.length - 1, i));
    strip.current?.scrollTo({ left: at * strip.current.clientWidth });
    setShown(at);
  };

  return (
    <div className={cn(styles.gallery, !inStock && styles.gone)}>
      <div
        ref={strip}
        className={styles.strip}
        onScroll={({ currentTarget: at }) => setShown(Math.round(at.scrollLeft / at.clientWidth))}
      >
        {images.map((src, i) => (
          <button key={src} type="button" className={styles.frame} aria-label={`Phóng to ${label(i)}`} onClick={() => setLarge(true)}>
            <Image src={src} alt={label(i)} fill priority={i === 0} sizes="(min-width: 860px) 50vw, 100vw" />
          </button>
        ))}
      </div>
      {images.length > 1 && (
        <div className={styles.thumbs}>
          {images.map((src, i) => (
            <button key={src} type="button" aria-label={`Xem ảnh ${i + 1}`} aria-current={shown === i || undefined} onClick={() => goTo(i)}>
              <Image src={src} alt="" fill sizes="6rem" />
            </button>
          ))}
        </div>
      )}
      <Dialog open={large} onOpenChange={setLarge}>
        <DialogContent
          className={cn("theme-shop", styles.enlarged)}
          onKeyDown={(event) => {
            if (event.key === "ArrowRight") goTo(shown + 1);
            if (event.key === "ArrowLeft") goTo(shown - 1);
          }}
        >
          <DialogTitle className="sr-only">{label(shown)}</DialogTitle>
          <DialogDescription className="sr-only">Phím mũi tên để xem ảnh khác, Esc để đóng.</DialogDescription>
          <Image src={images[shown]} alt={label(shown)} fill sizes="100vw" />
          <div className={styles.enlargedBar}>
            {images.length > 1 && (
              <>
                <button type="button" className={styles.secondary} aria-disabled={shown === 0} onClick={() => goTo(shown - 1)}>
                  Ảnh trước
                </button>
                <button type="button" className={styles.secondary} aria-disabled={shown === images.length - 1} onClick={() => goTo(shown + 1)}>
                  Ảnh sau
                </button>
              </>
            )}
            <button type="button" className={styles.secondary} onClick={() => setLarge(false)}>
              Đóng
            </button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

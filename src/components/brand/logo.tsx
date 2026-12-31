import { cn } from "@/lib/utils";
import { GLYPHS } from "./name-glyphs";
import { Nib } from "./nib";
import styles from "./logo.module.css";

/** The mark of the shop: the H of its name, laid through a ring with one stone. */
export function Logo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={cn("size-12 text-primary", styles.logo, className)} aria-hidden>
      <Nib>
        {/* The ring is open where the letter runs through it */}
        <path className={styles.ring} pathLength="1" d="M6.200 22.500A18 18 0 0 1 38.200 13.900" />
        <path className={styles.ring} pathLength="1" d="M12.900 39.200A18 18 0 0 0 36.700 37.700" />
      </Nib>
      <g className={styles.letter}>
        <path transform="translate(4.6 33) scale(0.0258 -0.0258)" d={GLYPHS.H.path} />
      </g>
      <path className={styles.stone} d="m24 1.500 4 3.800-4 5.200-4-5.200z" />
    </svg>
  );
}

import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Nib } from "./nib";
import styles from "./section-title.module.css";

/** A brilliant seen from above. */
function Stone() {
  return (
    <svg x="146" y="8" width="17" height="17" viewBox="0 0 24 24" className={styles.stone}>
      <path className={styles.girdle} d="M8 1.500h8L22.500 8v8L16 22.500H8L1.500 16V8z" />
      <path className={styles.table} d="M9.500 7h5L17 9.500v5L14.500 17h-5L7 14.500v-5z" />
      <path
        className={styles.facets}
        d="M8 1.500 9.500 7 1.500 8M16 1.500 14.500 7l8 1M22.500 16 17 14.500 16 22.500M1.500 16 7 14.500l1 8M12 1.500 9.500 7M12 1.500 14.500 7M22.500 12 17 9.500M22.500 12 17 14.500M12 22.500 14.500 17M12 22.500 9.500 17M1.500 12 7 9.500M1.500 12 7 14.500"
      />
    </svg>
  );
}

/**
 * Heading of a section: enamel letters after a golden initial, over a stroke of the same pen that loops around a stone.
 * `onGold` turns the enamel dark; `as="h1"` for the title of a whole page.
 */
export function SectionTitle({
  children,
  onGold = false,
  as: Heading = "h2",
}: {
  children: ReactNode;
  onGold?: boolean;
  as?: "h1" | "h2";
}) {
  return (
    <div className={cn(styles.heading, onGold && styles.onGold)}>
      <Heading className={cn("heading", styles.title)}>{children}</Heading>
      <svg viewBox="0 0 320 36" className={styles.flourish} aria-hidden>
        <Nib>
          <path
            className={styles.stroke}
            pathLength="1"
            d="M4 27C40 6 96 6 132 25c16 8 36 5 36-9 0-15-26-15-27 1-1 14 20 18 38 11C216 14 262 12 316 21"
          />
        </Nib>
        <Stone />
      </svg>
    </div>
  );
}

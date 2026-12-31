import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";
import { Nib } from "./nib";
import styles from "./gilt-frame.module.css";

/** A lacquered board in a gilt frame whose corners are curled by the pen of the headings. `--frame-corner` sets their size. */
export function GiltFrame({ className, children, ...rest }: ComponentProps<"div">) {
  return (
    <div className={cn(styles.frame, className)} {...rest}>
      {[0, 1, 2, 3].map((corner) => (
        <svg key={corner} viewBox="0 0 90 90" className={styles.corner} aria-hidden>
          <Nib>
            <path pathLength="1" d="M3 90C3 54 2 34 15 21c9-9 22-6 20 4-2 8-14 6-13-2C24 8 48 3 90 3" />
          </Nib>
        </svg>
      ))}
      {children}
    </div>
  );
}

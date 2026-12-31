import type { ReactNode } from "react";

/**
 * Draws its lines as with the nib that wrote the headings: thick downwards, a hairline across. The same thin line lies
 * six times along the edge of the nib, so a line can still be drawn with a dash and moved like any other.
 */
export function Nib({ children }: { children: ReactNode }) {
  return [-0.5, -0.3, -0.1, 0.1, 0.3, 0.5].map((at) => (
    <g key={at} style={{ transform: `translate(calc(var(--nib) * ${at}), calc(var(--nib) * ${(at * 0.35).toFixed(3)}))` }}>
      {children}
    </g>
  ));
}

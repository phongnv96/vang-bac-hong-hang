"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Nib } from "./nib";
import styles from "./brand-icon.module.css";

/**
 * The shop's own icons on a 48 grid, written with the pen of the headings, see Nib; a second, lighter line is for what
 * glitters. Each draws itself when it comes into view and then makes the gesture of its craft; hovering the link or row
 * around it (`data-icon-host`) repeats the gesture.
 */
const ICONS = {
  ring: (
    <>
      <path d="M14 24.500C17 20 23.500 17.500 29 19.500c6.500 2.300 9.500 9 7.500 15-2.200 6.700-9.500 10-16 7.800C13.500 40 10 33 12 26.500c2-6 7-9 12.500-9 4 0 7.500 1.500 11 0 2.500-1 4-2.500 5.500-4.500" />
      <g className={styles.rise}>
        <path className={styles.light} d="M19 4.500c3.500-.800 8-.800 11.500 0L34 9c-2.500 3-6 5.500-9.500 8.500-3-3-6-5.500-8.500-8.500zM16 9c5.500 1.200 12 1.200 18 0M21.500 9.500l3 8 4-8" />
      </g>
    </>
  ),
  wedding: (
    <>
      <g className={styles.left}>
        <path d="M24 17C17 13 7 18 5.500 27c-1.300 8 5 13 12 11.500C25 37 30 29.500 28 22.500c-1.200-4-4.500-6.500-9-6.500" />
      </g>
      <g className={styles.right}>
        <path className={styles.light} d="M27 34.500c4 5 12.500 3.500 15.500-3.500 3.200-7.500-1-14.500-8-15C27 15.500 20.500 22 20.500 29.500c0 4.500 2.500 8 6.500 9" />
      </g>
      <path className={styles.spark} d="M31 4.500c.500 3 1.500 4 4.500 4.500-3 .500-4 1.500-4.500 4.500-.500-3-1.500-4-4.500-4.500 3-.500 4-1.500 4.500-4.500z" />
    </>
  ),
  necklace: (
    <>
      <path d="M11.500 11C10 13 6.500 12 7 8.500 7.500 5.500 11.500 5.500 12 9c1 10 4.500 18.500 12 20.500C31.500 27.500 35 19 36 9c.500-3.500 4.500-3.500 5-.500.500 3.500-3 4.500-4.500 2.500" />
      <g className={styles.swing}>
        <path className={styles.light} d="M24 29.500c-4 4.500-6 7-5.500 10 .400 2.500 2.800 4 5.500 4s5-1.500 5.500-4c.500-3-1.500-5.500-5.500-10zM22 39c.300 1.200 1.200 2 2.500 2" />
      </g>
    </>
  ),
  bracelet: (
    <>
      <g className={styles.turn}>
        <path d="M29.500 10.500C27 6.500 32 4.500 33.500 8c1 2.500-1.500 4-4 2.500C17 5.500 6 13 5.500 24 5 34.500 13.500 42 23.500 42 34 42 42 34.500 42.500 25c.300-4-1-7.500-3-10.500" />
        <path d="M39.500 14.500c-3 .500-4-3-1.500-4 3-1 4.500 3 1.500 4z" />
        <path className={styles.light} d="M27 15c-8.500-2-15 3-15 10 0 6.500 5.500 11 12 11s12-4.500 12.500-10.500" />
      </g>
    </>
  ),
  craft: (
    <>
      <path d="M3.500 24c.500 2.500 3 3.500 6 3h31.500c-1 4.500-5 6.500-10.500 7 .300 4 2.500 6.500 7.500 8.500-7-1.500-16-1.500-23 0 5-2 7-4.500 7-8.500C15 33.500 9 32 6 27" />
      <ellipse className={styles.light} cx="17.500" cy="22" rx="6" ry="4.500" transform="rotate(-14 17.500 22)" />
      <g className={styles.strike}>
        <path d="M29 15.500c5-1 9-3.500 11-7.500 1-2.500 4-2 3.500.500M22 10c2-.500 3.500-2 4-4l6.500 9.500c-2 .500-3.500 1.500-4 3.500z" />
      </g>
    </>
  ),
  guarantee: (
    <>
      <path d="M16 6.500C12 4 8 7 9.500 11c.800 2 3.500 2 5.500 1.500M16 6.500h20c3.500 0 4 3.500 2 5.500M16 6.500c2 1.500 1.500 4 0 6.500-3.500 8-4.500 16-3 24 .800 4 4.500 5.500 8 3.500M36.500 12c-2 4-3 8-3.500 12" />
      <path d="M20.500 14.500c4-.800 7 .500 11-.500M19 20.500c4-.800 6.500.500 10.500-.500M18 26.500c2.500-.500 4 .300 6 0" />
      <g className={styles.stamp}>
        <path className={styles.light} d="M33 27.500c-4 0-6.500 2.700-6.500 6s2.500 6 6 6c3.800 0 6.500-2.700 6.500-6 0-3.500-2.700-6-6-6zM30 33.500c1 .800 1.600 1.600 2 2.700 1-2.200 2.200-3.700 4-5" />
        <path className={styles.light} d="M29.500 39c-.500 2-1.500 3.500-3 5M36 39c.500 2 1.500 3.500 3 5" />
      </g>
    </>
  ),
  exchange: (
    <>
      <path d="M24 12c-2.500-1.500-3-6 0-7 3 1 2.500 5.500 0 7v22c0 4-3 7-8 8.500 5.500-1.200 10.500-1.200 16 0-5-1.500-8-4.500-8-8.500" />
      <g className={styles.weigh}>
        <path d="M8.500 10c-2.500 1.500-1 5 2 4.500C16 13.500 19 11.500 24 12s8 2.500 13.500 2.500c3 0 4.500-3 2-4.500" />
        <path className={styles.light} d="M10.500 14.500 5 28h11.500zM4 28c.500 4 3.300 6 6.700 6s6.300-2 6.800-6zM37.500 14.500 32 28h11.500zM31 28c.500 4 3.300 6 6.700 6s6.300-2 6.800-6z" />
      </g>
    </>
  ),
  ledger: (
    <>
      <path d="M24 13C19.500 8 12 7 5 9.500c1.500 9 1.500 18 0 27 7-2 14-1.500 19 4 5-5.500 12-6 17-4 2.500 1 4-1.500 2-3-1.500-1-3 .500-2.500 2.500-1.500-9-1-18 .500-26.500C35 7 28.500 8 24 13zM24 13c1 9 1 18 0 27.500" />
      <path d="M10.500 16c3-.700 6 0 9 2M10.800 22c3-.700 6 0 9 2M10.500 28c3-.700 6 0 9 2" />
      <path className={cn(styles.light, styles.climb)} d="M27.500 31c3.500 0 3-6 5.500-6 2.200 0 1.500-4 4.500-9.500" />
    </>
  ),
  phone: (
    <>
      <g className={styles.shake}>
        <path d="M15.500 5.500c-4 0-8 2.500-7.500 7C9.500 26 20 36.500 33 38.500c4.500.500 7-3 7-7-3-1-5.500-2.500-8-4.500-2 .500-3 2-3.500 4C23 28.500 18.500 23.500 16 17.500c2-.500 3.500-1.500 4-3.500-2-2.500-3.500-5.500-4.500-8.500zM35 38.500c.500 5-7 7-12 4-4-2.300-8.500-1.500-10 .500" />
        <path className={styles.light} d="M27 7c7.500.500 13.500 6 14.500 14M27 14c4 .500 7 3.200 7.800 7.500" />
      </g>
    </>
  ),
  chat: (
    <>
      <path d="M31 8.500C18.500 4.500 6 10.500 5.500 21c-.200 5 2.500 9 6.500 11.500.300 4-1.500 7-6 8.500 6.500 1 11.500-1.500 14.500-6C32 36.500 42.500 30.500 42.500 20.500c0-8-7.500-13.500-17-14-4 0-7.500.700-10.500 2.500" />
      <g className={styles.dots}>
        <path className={styles.light} d="M14 23c2-4.500 4.800-5 5.200-1.500s2.800 3.500 4.800 0 4.800-4 5.200-.800 2.500 3.300 5 .300" />
      </g>
    </>
  ),
  place: (
    <>
      <path className={styles.light} d="M17 34c-6 .500-11.500 2.500-10.500 5.500 1 3 12 4 20.500 2.500 6-1 10-4 14.500-2.500 2.500 1 1.500 3.500-.500 3" />
      <g className={styles.drop}>
        <path d="M26 4.500C17.500 2.500 10.500 8.500 11 16.500c.500 8 8 14 13 23.500C29 30.500 36.500 24.500 37 16 37.300 9 31.500 4 24.500 4c-3 0-5.500 1-7.500 2.500" />
        <path d="M25.500 11c-3.500-1-7 1.500-7 5.500 0 3 2.500 5.500 5.500 5.500s5.700-2.500 5.700-5.700c0-3-2.200-5.300-5.200-5.300" />
      </g>
    </>
  ),
} satisfies Record<string, ReactNode>;

export type BrandIconName = keyof typeof ICONS;

export function BrandIcon({ name, className }: { name: BrandIconName; className?: string }) {
  const svg = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const icon = svg.current!;
    // Every line gets length 1, so that one animation draws them all
    icon.querySelectorAll("path, ellipse").forEach((line) => line.setAttribute("pathLength", "1"));
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        icon.dataset.drawn = "";
        observer.disconnect();
      },
      { threshold: 0.6 }
    );
    observer.observe(icon);
    return () => observer.disconnect();
  }, []);

  return (
    <svg ref={svg} viewBox="0 0 48 48" className={cn("size-6", styles.icon, className)} aria-hidden>
      <Nib>{ICONS[name]}</Nib>
    </svg>
  );
}

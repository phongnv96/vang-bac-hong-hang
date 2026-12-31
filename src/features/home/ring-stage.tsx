"use client";

import { useEffect, useRef, type ReactNode } from "react";
import type { RingScene } from "./ring-scene";
import type { SilkScene } from "./silk-scene";
import styles from "./home.module.css";

const HEADER = 88;

/** Pins its children while the page scrolls the visitor through a gold ring. */
export function RingStage({ children, behind }: { children: ReactNode; behind: ReactNode }) {
  const journey = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const silkCanvas = useRef<HTMLCanvasElement>(null);
  const board = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const wrap = journey.current!;
    const pinned = stage.current!;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    const pointer = { x: 0, y: 0, smoothX: 0, smoothY: 0 };
    let ring: RingScene | null = null;
    let silk: SilkScene | null = null;
    let gone = false;
    let frame = 0;
    let visible = false;
    let progress = -1;
    let last = 0;

    const target = () => {
      const distance = wrap.offsetHeight - window.innerHeight;
      return Math.min(1, Math.max(0, -wrap.getBoundingClientRect().top / distance));
    };

    const draw = (time: number) => {
      frame = 0;
      if (still.matches) {
        silk?.render(0, 0, 0);
        ring?.render(0, 0, 0, 0);
        return;
      }
      const goal = target();
      // Eases by time, so that slow and fast screens move alike
      const ease = 1 - Math.exp(-Math.min(time - last, 100) / 110);
      last = time;
      progress = progress < 0 ? goal : progress + (goal - progress) * ease;
      if (Math.abs(goal - progress) < 0.0005) progress = goal;
      pinned.style.setProperty("--p", progress.toFixed(4));
      pinned.toggleAttribute("data-past-offer", progress > 0.2);
      pinned.toggleAttribute("data-at-board", progress > 0.34);
      pointer.smoothX += (pointer.x - pointer.smoothX) * ease * 0.4;
      pointer.smoothY += (pointer.y - pointer.smoothY) * ease * 0.4;
      silk?.render(time / 1000, pointer.smoothX, pointer.smoothY);
      const opening = ring?.render(progress, time / 1000, pointer.smoothX, pointer.smoothY);
      if (opening) {
        // As large as fits the opening, corners included, and the screen below the header
        const { offsetWidth, offsetHeight } = board.current!;
        const fit = Math.min(
          (opening * 0.97 * 2) / Math.hypot(offsetWidth, offsetHeight),
          (window.innerHeight - 2 * HEADER) / offsetHeight
        );
        pinned.style.setProperty("--opening", `${opening.toFixed(1)}px`);
        pinned.style.setProperty("--fit", Math.min(1, fit).toFixed(4));
      }
      if (visible) schedule();
    };
    const schedule = () => {
      if (!frame && !gone) frame = requestAnimationFrame(draw);
    };

    const onResize = () => {
      silk?.resize();
      ring?.resize();
      schedule();
    };
    const onPointer = (event: PointerEvent) => {
      pointer.x = (event.clientX / window.innerWidth) * 2 - 1;
      pointer.y = (event.clientY / window.innerHeight) * 2 - 1;
    };

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) schedule();
    });
    observer.observe(wrap);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", onResize);
    window.addEventListener("pointermove", onPointer, { passive: true });
    still.addEventListener("change", onResize);

    // The words are there first; without WebGL they stay, under a picture of the rings
    Promise.all([import("./ring-scene"), import("./silk-scene")])
      .then(([{ createRingScene }, { createSilkScene }]) => {
        if (gone) return;
        silk = createSilkScene(silkCanvas.current!);
        silk.resize();
        pinned.dataset.silk = "";
        ring = createRingScene(canvas.current!, pinned.querySelector<HTMLElement>("[data-name]")!);
        ring.resize();
        pinned.dataset.necklace = "";
        schedule();
        // The words can move when their font arrives
        void document.fonts.ready.then(onResize);
      })
      .catch((error) => {
        console.warn("[RingStage] no 3D scene:", error);
        pinned.dataset.flat = "";
      });

    return () => {
      gone = true;
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("pointermove", onPointer);
      still.removeEventListener("change", onResize);
      silk?.dispose();
      ring?.dispose();
    };
  }, []);

  return (
    <div ref={journey} className={styles.journey}>
      <div id="gia-hom-nay" className={styles.priceAnchor} />
      <div ref={stage} className={styles.stage}>
        <canvas ref={silkCanvas} className={styles.silk} aria-hidden />
        {children}
        <div className={styles.opening}>
          <div ref={board} className={styles.boardWrap}>
            {behind}
          </div>
        </div>
        <canvas ref={canvas} className={styles.canvas} aria-hidden />
      </div>
    </div>
  );
}

import wedding from "../../../public/goc/do-cuoi.webp";
import savings from "../../../public/goc/tich-tru.webp";
import silver from "../../../public/goc/trang-suc-bac.webp";
import gold from "../../../public/goc/trang-suc-vang.webp";
import type { StaticImageData } from "next/image";
import type { CornerId } from "@/lib/corners";

/** Imported, so that a new picture gets a new address and no cache keeps the old one. */
export const CORNER_ART: Record<CornerId, StaticImageData> = {
  "tich-tru": savings,
  "do-cuoi": wedding,
  "trang-suc-vang": gold,
  "trang-suc-bac": silver,
};

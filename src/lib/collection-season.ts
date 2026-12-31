import type { Collection } from "../types/products";

/** Those to put forward on `today` (YYYY-MM-DD). One without any date is always there and never in season. */
export function inSeason<C extends Pick<Collection, "startsOn" | "endsOn">>(collections: C[], today: string): C[] {
  return collections
    .filter(
      ({ startsOn, endsOn }) =>
        (startsOn || endsOn) && (!startsOn || startsOn <= today) && (!endsOn || today <= endsOn)
    )
    .sort((a, b) => (a.endsOn ?? "9999").localeCompare(b.endsOn ?? "9999"));
}

export const slugOf = (name: string) =>
  name
    .toLowerCase()
    .replaceAll("đ", "d")
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "") || "bo-suu-tap";

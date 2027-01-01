/** What a piece is. The keys are in page addresses and in the database. */
export const KINDS = {
  nhan: "Nhẫn",
  "day-chuyen": "Dây chuyền",
  "lac-vong": "Lắc và vòng",
  "bong-tai": "Bông tai",
  kieng: "Kiềng",
  "mat-day": "Mặt dây",
  khac: "Khác",
} as const;

/** The names are those on the price board, except the last. */
export const MATERIALS = {
  "nhan-tron": "Nhẫn Tròn",
  "nu-trang": "Nữ Trang",
  "vang-10k": "Vàng Tây 10K",
  bac: "Bạc",
  khac: "Khác",
} as const;

/** Priced by weight. Silver is not: whether the board gives it per chỉ or per lượng is not confirmed. */
export const GOLD = ["nhan-tron", "nu-trang", "vang-10k"] as const;

export const AUDIENCES = { nu: "Nữ", nam: "Nam", "tre-em": "Trẻ em" } as const;

/** From, inclusive, and to, exclusive, in đồng. */
export const PRICE_BANDS = {
  "duoi-2": [0, 2e6],
  "2-5": [2e6, 5e6],
  "5-15": [5e6, 15e6],
  "tu-15": [15e6, Infinity],
} as const;

/** From, inclusive, and to, exclusive, in chỉ. */
export const WEIGHT_BANDS = {
  "duoi-1": [0, 1],
  "1-2": [1, 2],
  "2-5": [2, 5],
  "tu-5": [5, Infinity],
} as const;

export const MAX_PHOTOS = 6;
export const NEW_DAYS = 30;

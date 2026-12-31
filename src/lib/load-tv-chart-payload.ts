import { db } from "@/lib/db";
import { DEFAULT_PRICES } from "@/configs/prices";
import {
  buildDailyChartSeries,
  type DailyChartPoint,
  type GoldPriceDayRow,
  type SnapshotRow,
} from "@/lib/gold-price-history";
import { fetchTvDisplaySettings } from "@/lib/tv-display";
import { getCalendarDateString } from "@/lib/prices-date";
import type { TvDisplaySettings } from "@/types/tv-display";

export interface TvChartClientPayload {
  labels: string[];
  values: number[];
  title: string;
  slideIntervalSec: number;
  empty: boolean;
}

async function queryHistoryData(chartDays: number) {
  const today = new Date(`${getCalendarDateString()}T00:00:00`);
  const windowStart = new Date(today);
  windowStart.setDate(today.getDate() - (chartDays - 1));
  const extStart = new Date(windowStart);
  extStart.setDate(windowStart.getDate() - 120);

  const extKey = getCalendarDateString(extStart);
  const todayKey = getCalendarDateString(today);

  // allSettled: one failing query must not blank the TV board
  const [snaps, gold] = await Promise.allSettled([
    db.query<SnapshotRow>(
      "SELECT recorded_at, prices FROM gold_price_snapshots WHERE recorded_at >= $1 ORDER BY recorded_at",
      [extStart]
    ),
    // date::text, pg would otherwise return a Date
    db.query<GoldPriceDayRow>(
      "SELECT date::text, prices FROM gold_prices WHERE date BETWEEN $1 AND $2 ORDER BY date",
      [extKey, todayKey]
    ),
  ]);

  return {
    snapshots: snaps.status === "fulfilled" ? snaps.value.rows : [],
    goldPriceDays: gold.status === "fulfilled" ? gold.value.rows : [],
    snapErr: snaps.status === "rejected" ? snaps.reason : null,
    goldErr: gold.status === "rejected" ? gold.reason : null,
  };
}

function toClientPayload(
  points: DailyChartPoint[],
  settings: TvDisplaySettings
): TvChartClientPayload {
  const productName =
    DEFAULT_PRICES[settings.chart_row_index]?.name ?? `Dòng ${settings.chart_row_index + 1}`;
  const fieldLabel = settings.chart_field === "buy" ? "Mua vào" : "Bán ra";

  return {
    labels: points.map((p) => p.label),
    values: points.map((p) => p.value),
    title: `${productName} — ${fieldLabel}`,
    slideIntervalSec: settings.slide_interval_sec,
    empty: points.length === 0,
  };
}

export interface TvChartHistoryResult {
  points: DailyChartPoint[];
  chart: TvChartClientPayload;
  settings: TvDisplaySettings;
  chart_days: number;
}

export async function loadTvChartHistory(chartDaysOverride?: number): Promise<TvChartHistoryResult> {
  const settings = await fetchTvDisplaySettings();
  const chartDays =
    chartDaysOverride != null
      ? Math.min(365, Math.max(1, Math.trunc(chartDaysOverride)))
      : settings.chart_days;

  const { snapshots, goldPriceDays, snapErr, goldErr } = await queryHistoryData(chartDays);

  if (snapErr) {
    console.error("[loadTvChartHistory] snapshots:", snapErr);
  }
  if (goldErr) {
    console.error("[loadTvChartHistory] gold_prices:", goldErr);
  }

  const points = buildDailyChartSeries({
    snapshots,
    goldPriceDays,
    chartDays,
    rowIndex: settings.chart_row_index,
    field: settings.chart_field,
  });

  const chart = toClientPayload(points, settings);

  return {
    points,
    chart,
    settings,
    chart_days: chartDays,
  };
}

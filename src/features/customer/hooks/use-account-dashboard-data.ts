"use client";

import { useCallback, useState } from "react";
import {
  getPortfolio,
  getSold,
  listTransactions,
  getLatestPrices,
  type PortfolioSummary,
  type SoldSummaryResponse,
  type SoldItemDetail,
  type Transaction,
} from "@/lib/customer-api";

export type SoldGroupBy = "monthly" | "yearly" | "custom";

export function useAccountDashboardData(
  soldGroupBy: SoldGroupBy,
  dateFrom: string,
  dateTo: string
) {
  const [portfolio, setPortfolio] = useState<PortfolioSummary | null>(null);
  const [soldSummary, setSoldSummary] = useState<SoldSummaryResponse | null>(
    null
  );
  const [soldItems, setSoldItems] = useState<SoldItemDetail[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [availableGoldTypes, setAvailableGoldTypes] = useState<string[]>([]);
  const [dataLoading, setDataLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  const loadData = useCallback(async () => {
    setDataLoading(true);
    setLoadError("");
    try {
      const custom = soldGroupBy === "custom";
      const [p, sold, t, pricesRes] = await Promise.all([
        getPortfolio(),
        getSold({
          group_by: soldGroupBy,
          date_from: custom ? dateFrom : "",
          date_to: custom ? dateTo : "",
        }),
        listTransactions(),
        getLatestPrices(),
      ]);
      setPortfolio(p);
      setSoldSummary(sold.summary);
      setSoldItems(sold.items);
      setTransactions(t.items);
      if (pricesRes?.prices) {
        setAvailableGoldTypes(
          pricesRes.prices
            .map(
              (pr) =>
                pr.name ||
                pr.type ||
                (pr as { row_name?: string }).row_name
            )
            .filter(Boolean) as string[]
        );
      }
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : "Không tải được dữ liệu");
    } finally {
      setDataLoading(false);
    }
  }, [soldGroupBy, dateFrom, dateTo]);

  return {
    portfolio,
    soldSummary,
    soldItems,
    transactions,
    availableGoldTypes,
    dataLoading,
    loadError,
    loadData,
    setDataLoading,
  };
}

/**
 * Customer API client. The session is in an httpOnly cookie, so the server knows whose data it is.
 */

async function customerFetch<T>(path: string, method = "GET", body?: unknown): Promise<T> {
  const res = await fetch(`/api/customer${path}`, {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (res.ok) return res.json();

  if (res.status === 401 && path !== "/login") {
    // The session is over: without its cookies the login page opens
    await logout();
    window.location.href = "/dang-nhap";
  }
  const data = await res.json().catch(() => ({}));
  throw new Error(data.error || "Lỗi máy chủ, vui lòng thử lại sau");
}

// --- Account ---

export async function loginWithGoogle(credential: string) {
  return customerFetch<unknown>("/login", "POST", { credential });
}

export async function updateCustomerPhone(phone: string) {
  return customerFetch<unknown>("/phone", "PUT", { phone });
}

// --- Prices ---

export async function getLatestPrices() {
  const res = await fetch("/api/prices");
  if (!res.ok) throw new Error("Failed to fetch prices");
  return res.json() as Promise<{
    prices: Array<{ name?: string; type?: string; buy?: string; sell?: string }>;
    date: string;
    exists: boolean;
  }>;
}

// --- Transactions ---

export async function getPortfolio() {
  return customerFetch<PortfolioSummary>("/portfolio");
}

export async function getSold(params: { group_by: string; date_from: string; date_to: string }) {
  return customerFetch<{ summary: SoldSummaryResponse; items: SoldItemDetail[] }>(
    `/sold?${new URLSearchParams(params)}`
  );
}

export async function listTransactions() {
  return customerFetch<{ items: Transaction[] }>("/transactions");
}

export async function createTransaction(data: TransactionInput) {
  return customerFetch<unknown>("/transactions", "POST", data);
}

export async function updateTransaction(txId: string, data: TransactionInput) {
  return customerFetch<unknown>(`/transactions/${txId}`, "PUT", data);
}

export async function deleteTransaction(txId: string) {
  return customerFetch<unknown>(`/transactions/${txId}`, "DELETE");
}

// --- Logout ---

export async function logout() {
  await fetch("/api/customer/logout", { method: "POST" });
}

// --- Types ---

export interface PortfolioItem {
  gold_type: string;
  total_quantity: number;
  avg_buy_price: number;
  total_invested: number;
  current_price: number | null;
  current_value: number | null;
  unrealized_pnl: number | null;
  unrealized_pnl_percent: number | null;
}

export interface PortfolioSummary {
  items: PortfolioItem[];
  total_invested: number;
  total_current_value: number | null;
  total_unrealized_pnl: number | null;
  total_unrealized_pnl_percent: number | null;
}

export interface Transaction {
  id: string;
  customer_id: string;
  type: "buy" | "sell";
  gold_type: string;
  quantity: number;
  unit_price: number;
  transaction_date: string;
  source: "store" | "self";
  notes: string | null;
  created_at: string | null;
  updated_at: string | null;
}

export interface TransactionInput {
  type: "buy" | "sell";
  gold_type: string;
  quantity: number;
  unit_price: number;
  transaction_date: string;
  notes?: string;
}

export interface PeriodSummary {
  period: string;
  total_sold_value: number;
  total_buy_cost: number;
  total_realized_pnl: number;
  transaction_count: number;
}

export interface SoldSummaryResponse {
  periods: PeriodSummary[];
  overall_realized_pnl: number;
  overall_transaction_count: number;
}

export interface SoldItemDetail {
  id: string;
  gold_type: string;
  quantity: number;
  buy_price: number;
  sell_price: number;
  buy_date: string;
  sell_date: string;
  realized_pnl: number;
  source: "store" | "self";
}

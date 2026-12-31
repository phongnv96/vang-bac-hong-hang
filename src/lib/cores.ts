/**
 * Calls the accounts part of the shared core (server only).
 * A failure comes back as `{ code }`; CORES_DOWN also covers a wrong key or address.
 */
export async function cores<T extends object>(
  path: string,
  { method = "GET", token = "", body }: { method?: string; token?: string; body?: unknown } = {}
): Promise<(T & { code?: undefined }) | { code: string }> {
  try {
    const res = await fetch(`${process.env.CORES_URL}/v1/accounts${path}`, {
      method,
      headers: { "X-App-Key": process.env.CORES_KEY ?? "", "X-Session-Token": token },
      body: JSON.stringify(body),
      cache: "no-store",
      signal: AbortSignal.timeout(15_000),
    });
    const data = res.status === 204 ? {} : await res.json();
    if (!res.ok && !data.code) throw new Error(`status ${res.status}`);
    return data;
  } catch (error) {
    console.error(`[cores] ${method} ${path}:`, error);
    return { code: "CORES_DOWN" };
  }
}

export interface CoreUser {
  id: string;
  email: string;
  name: string;
  picture: string;
}

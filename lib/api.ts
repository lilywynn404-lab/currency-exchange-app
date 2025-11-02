import { ExchangeRate, HistoricalRate, HistoryPoint } from "@/types/currency";

const FRANKFURTER_API_BASE = "https://api.frankfurter.app";

export async function fetchExchangeRate(
  amount: number,
  from: string,
  to: string
): Promise<ExchangeRate> {
  // Add timeout to prevent hanging
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 12000); // 12 second timeout

  // FASTER: Don't include amount parameter - API responds faster without it
  // We'll calculate the conversion client-side (instant)
  const fromEncoded = encodeURIComponent(from);
  const toEncoded = encodeURIComponent(to);

  try {
    const response = await fetch(
      `${FRANKFURTER_API_BASE}/latest?from=${fromEncoded}&to=${toEncoded}`,
      {
        signal: controller.signal,
        mode: "cors",
        headers: {
          Accept: "application/json",
        },
        keepalive: true, // Keep connection alive for reuse
      }
    );

    clearTimeout(timeoutId);

    if (!response.ok) {
      if (response.status === 522 || response.status === 524) {
        throw new Error(
          "Server timeout. The service is taking too long. Please try again later."
        );
      }
      if (response.status >= 500) {
        throw new Error(
          "Server error. The exchange rate service may be experiencing issues."
        );
      }
      throw new Error(`Failed to fetch exchange rate (${response.status})`);
    }

    const data = await response.json();

    return data as ExchangeRate;
  } catch (error) {
    clearTimeout(timeoutId);

    if (error instanceof Error) {
      if (error.name === "AbortError") {
        throw new Error(
          "Request timeout. The server is taking too long. Please try again."
        );
      }
      if (
        error instanceof TypeError &&
        (error.message.includes("Failed to fetch") ||
          error.message.includes("NetworkError") ||
          error.message.includes("CORS"))
      ) {
        throw new Error(
          "Network error. Please check your internet connection or try again later."
        );
      }
    }
    throw error;
  }
}

export async function fetchHistoricalRates(
  from: string,
  to: string,
  days: number = 30
): Promise<HistoricalRate> {
  const endDate = new Date();
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - days);

  const formatDate = (date: Date) => date.toISOString().split("T")[0];

  try {
    const response = await fetch(
      `${FRANKFURTER_API_BASE}/${formatDate(startDate)}..${formatDate(
        endDate
      )}?from=${from}&to=${to}`,
      {
        mode: "cors",
        headers: {
          Accept: "application/json",
        },
      }
    );

    if (!response.ok) {
      if (response.status === 522) {
        throw new Error(
          "The exchange rate service is currently unavailable. Please try again later."
        );
      }
      if (response.status >= 500) {
        throw new Error(
          "Server error. The exchange rate service may be experiencing issues."
        );
      }
      throw new Error(`Failed to fetch historical rates (${response.status})`);
    }

    return response.json();
  } catch (error) {
    if (
      error instanceof TypeError &&
      error.message.includes("Failed to fetch")
    ) {
      throw new Error(
        "Network error. Please check your internet connection or try again later."
      );
    }
    throw error;
  }
}

export async function fetchAvailableCurrencies(): Promise<string[]> {
  const response = await fetch(`${FRANKFURTER_API_BASE}/currencies`);

  if (!response.ok) {
    throw new Error("Failed to fetch currencies");
  }

  const data = await response.json();
  return Object.keys(data);
}

// ---- History (Frankfurter) ----
// https://api.frankfurter.app/{start}..{end}?from=USD&to=THB

function formatISO(d: Date): string {
  return d.toISOString().slice(0, 10);
}

function addDays(date: Date, n: number): Date {
  const d = new Date(date);
  d.setDate(d.getDate() + n);
  return d;
}

export async function fetchRateHistory(
  from: string,
  to: string,
  days: 7 | 30
): Promise<HistoryPoint[]> {
  const end = new Date(); // today
  const start = addDays(end, -(days + 1)); // small buffer

  const url = `${FRANKFURTER_API_BASE}/${formatISO(start)}..${formatISO(
    end
  )}?from=${from}&to=${to}`;

  // Add timeout to prevent hanging
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 20000); // 20 second timeout for history

  try {
    const res = await fetch(url, {
      signal: controller.signal,
      mode: "cors",
      headers: {
        Accept: "application/json",
      },
    });

    clearTimeout(timeoutId);

    if (!res.ok) {
      if (res.status === 522 || res.status === 524) {
        throw new Error(
          "Server timeout. The service is taking too long. Please try again later."
        );
      }
      if (res.status >= 500) {
        throw new Error(
          "Server error. The exchange rate service may be experiencing issues."
        );
      }
      throw new Error(`Failed to fetch history (${res.status})`);
    }

    const json = (await res.json()) as {
      rates: Record<string, Record<string, number>>;
    };

    // Frankfurter returns only business days. Fill missing dates by carrying last known rate.
    // 1) Build sorted date list (inclusive)
    const allDates: string[] = [];
    for (let d = new Date(formatISO(start)); d <= end; d = addDays(d, 1)) {
      allDates.push(formatISO(d));
    }

    // 2) Map API rates (e.g., {"2025-10-30": {"THB": 32.39}})
    const raw: Record<string, number> = {};
    for (const [date, obj] of Object.entries(json.rates)) {
      const v = obj[to];
      if (typeof v === "number") raw[date] = v;
    }

    // 3) Fill forward
    const out: HistoryPoint[] = [];
    let last: number | undefined;
    for (const d of allDates) {
      if (raw[d] != null) last = raw[d];
      if (last != null) out.push({ date: d, rate: last });
    }

    // Keep only the last N exact days
    return out.slice(-days);
  } catch (error) {
    clearTimeout(timeoutId);

    if (error instanceof Error) {
      if (error.name === "AbortError") {
        throw new Error(
          "Request timeout. The server is taking too long. Please try again."
        );
      }
      if (
        error instanceof TypeError &&
        (error.message.includes("Failed to fetch") ||
          error.message.includes("NetworkError") ||
          error.message.includes("CORS"))
      ) {
        throw new Error(
          "Network error. Please check your internet connection or try again later."
        );
      }
    }
    throw error;
  }
}

export interface ExchangeRate {
  rates: Record<string, number>;
  base: string;
  date: string;
}

export interface HistoricalRate {
  dates: Record<string, Record<string, number>>;
  base: string;
  start_date: string;
  end_date: string;
}

export interface CurrencyPair {
  from: string;
  to: string;
}

export interface HistoryPoint {
  date: string;
  rate: number;
}

export const CURRENCY_LIST = [
  "AUD",
  "BGN",
  "BRL",
  "CAD",
  "CHF",
  "CNY",
  "CZK",
  "DKK",
  "EUR",
  "GBP",
  "HKD",
  "HUF",
  "IDR",
  "ILS",
  "INR",
  "ISK",
  "JPY",
  "KRW",
  "MXN",
  "MYR",
  "NOK",
  "NZD",
  "PHP",
  "PLN",
  "RON",
  "SEK",
  "SGD",
  "THB",
  "TRY",
  "USD",
  "ZAR",
];

/**
 * Currency code to flag emoji mapping
 * Maps ISO 4217 currency codes to their corresponding country/region flag emojis
 */
export const CURRENCY_FLAGS: Record<string, string> = {
  USD: "🇺🇸", // United States
  EUR: "🇪🇺", // European Union
  GBP: "🇬🇧", // United Kingdom
  JPY: "🇯🇵", // Japan
  CNY: "🇨🇳", // China
  AUD: "🇦🇺", // Australia
  CAD: "🇨🇦", // Canada
  CHF: "🇨🇭", // Switzerland
  HKD: "🇭🇰", // Hong Kong
  SGD: "🇸🇬", // Singapore
  THB: "🇹🇭", // Thailand
  INR: "🇮🇳", // India
  KRW: "🇰🇷", // South Korea
  NZD: "🇳🇿", // New Zealand
  MXN: "🇲🇽", // Mexico
  BRL: "🇧🇷", // Brazil
  ZAR: "🇿🇦", // South Africa
  TRY: "🇹🇷", // Turkey
  RUB: "🇷🇺", // Russia
  SEK: "🇸🇪", // Sweden
  NOK: "🇳🇴", // Norway
  DKK: "🇩🇰", // Denmark
  PLN: "🇵🇱", // Poland
  CZK: "🇨🇿", // Czech Republic
  HUF: "🇭🇺", // Hungary
  RON: "🇷🇴", // Romania
  BGN: "🇧🇬", // Bulgaria
  IDR: "🇮🇩", // Indonesia
  MYR: "🇲🇾", // Malaysia
  PHP: "🇵🇭", // Philippines
  ILS: "🇮🇱", // Israel
  ISK: "🇮🇸", // Iceland
};

/**
 * Default flag emoji for currencies without a specific flag mapping
 */
export const DEFAULT_FLAG = "🏳️";

/**
 * Get the flag emoji for a given currency code
 * @param code - ISO 4217 currency code (e.g., "USD", "EUR")
 * @returns Flag emoji string
 */
export function getFlagEmoji(code: string): string {
  return CURRENCY_FLAGS[code] || DEFAULT_FLAG;
}

import { fetchExchangeRate, fetchHistoricalRates } from "../api";

// Mock global fetch
global.fetch = jest.fn();

describe("Frankfurter API", () => {
  beforeEach(() => {
    (fetch as jest.Mock).mockClear();
  });

  describe("fetchExchangeRate", () => {
    it("should fetch exchange rate successfully", async () => {
      const mockResponse = {
        base: "USD",
        date: "2024-01-01",
        rates: { EUR: 0.92 },
      };

      (fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => mockResponse,
      });

      const result = await fetchExchangeRate(1, "USD", "EUR");

      expect(result).toEqual(mockResponse);
      expect(fetch).toHaveBeenCalledWith(
        expect.stringContaining(
          "https://api.frankfurter.app/latest?from=USD&to=EUR"
        ),
        expect.objectContaining({
          headers: expect.objectContaining({
            Accept: "application/json",
          }),
        })
      );
    });

    it("should throw error on failed request", async () => {
      (fetch as jest.Mock).mockResolvedValueOnce({
        ok: false,
      });

      await expect(fetchExchangeRate(1, "USD", "EUR")).rejects.toThrow(
        "Failed to fetch exchange rate"
      );
    });
  });

  describe("fetchHistoricalRates", () => {
    it("should fetch historical rates successfully", async () => {
      const mockResponse = {
        base: "USD",
        start_date: "2024-01-01",
        end_date: "2024-01-31",
        dates: {
          "2024-01-01": { EUR: 0.92 },
          "2024-01-02": { EUR: 0.93 },
        },
      };

      (fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => mockResponse,
      });

      const result = await fetchHistoricalRates("USD", "EUR", 30);

      expect(result).toEqual(mockResponse);
      expect(fetch).toHaveBeenCalledWith(
        expect.stringContaining("https://api.frankfurter.app/")
      );
    });
  });
});

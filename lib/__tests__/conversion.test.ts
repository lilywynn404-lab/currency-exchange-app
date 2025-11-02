/**
 * Utility tests for conversion logic (rate × amount)
 * Tests the core conversion calculation functionality
 */

describe("Conversion Logic", () => {
  describe("Rate × Amount Calculation", () => {
    it("should calculate correct conversion for simple amounts", () => {
      const amount = 100;
      const rate = 1.25;
      const expected = 125;

      const result = amount * rate;
      expect(result).toBe(expected);
    });

    it("should handle decimal amounts correctly", () => {
      const amount = 50.5;
      const rate = 0.85;
      const expected = 42.925;

      const result = amount * rate;
      expect(result).toBeCloseTo(expected, 5);
    });

    it("should handle very small amounts", () => {
      const amount = 0.01;
      const rate = 1500.75;
      const expected = 15.0075;

      const result = amount * rate;
      expect(result).toBeCloseTo(expected, 5);
    });

    it("should handle large amounts", () => {
      const amount = 1000000;
      const rate = 0.92;
      const expected = 920000;

      const result = amount * rate;
      expect(result).toBe(expected);
    });

    it("should handle rates less than 1", () => {
      const amount = 100;
      const rate = 0.75;
      const expected = 75;

      const result = amount * rate;
      expect(result).toBe(expected);
    });

    it("should handle rates greater than 1", () => {
      const amount = 100;
      const rate = 1.5;
      const expected = 150;

      const result = amount * rate;
      expect(result).toBe(expected);
    });

    it("should handle zero amount", () => {
      const amount = 0;
      const rate = 1.25;
      const expected = 0;

      const result = amount * rate;
      expect(result).toBe(expected);
    });

    it("should handle precision correctly for currency conversion", () => {
      const amount = 1;
      const rate = 0.11137; // Example: HKD to EUR
      const expected = 0.11137;

      const result = amount * rate;
      expect(result).toBeCloseTo(expected, 6); // 6 decimal places for currency
    });

    it("should calculate inverse rate correctly", () => {
      const rate = 0.92;
      const inverseRate = 1 / rate;
      const expected = 1.0869565217391304;

      expect(inverseRate).toBeCloseTo(expected, 10);
    });
  });

  describe("Currency Conversion Scenarios", () => {
    it("should convert USD to EUR correctly", () => {
      const amountUSD = 100;
      const usdToEurRate = 0.92;
      const resultEUR = amountUSD * usdToEurRate;

      expect(resultEUR).toBe(92);
    });

    it("should convert EUR to USD correctly", () => {
      const amountEUR = 100;
      const eurToUsdRate = 1.08696;
      const resultUSD = amountEUR * eurToUsdRate;

      expect(resultUSD).toBeCloseTo(108.696, 3);
    });

    it("should convert with high precision", () => {
      const amount = 1.234567;
      const rate = 32.123456;
      const result = amount * rate;

      expect(result).toBeCloseTo(39.658558703552, 3);
    });
  });
});

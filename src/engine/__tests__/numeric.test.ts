import { describe, expect, it } from "vitest";

import {
  nearlyEqual,
  nearlyZero,
  nearlyInteger,
  clamp,
  radiansToDegrees,
  degreesToRadians,
  roundTo,
  formatNumber,
} from "../core/numeric";

describe("numeric utilities", () => {
  describe("nearlyEqual", () => {
    it("recognizes approximately equal numbers", () => {
      expect(nearlyEqual(0.1 + 0.2, 0.3)).toBe(true);
    });

    it("recognizes exactly equal numbers", () => {
      expect(nearlyEqual(5, 5)).toBe(true);
    });

    it("rejects different numbers", () => {
      expect(nearlyEqual(5, 6)).toBe(false);
    });

    it("rejects NaN and infinities", () => {
      expect(nearlyEqual(NaN, NaN)).toBe(false);
      expect(nearlyEqual(Infinity, Infinity)).toBe(false);
    });
  });

  describe("nearlyZero", () => {
    it("recognizes values close to zero", () => {
      expect(nearlyZero(1e-14)).toBe(true);
    });

    it("rejects values outside tolerance", () => {
      expect(nearlyZero(1e-5)).toBe(false);
    });
  });

  describe("nearlyInteger", () => {
    it("recognizes approximately integer values", () => {
      expect(nearlyInteger(4.0000000001)).toBe(true);
    });

    it("rejects non-integer values", () => {
      expect(nearlyInteger(4.5)).toBe(false);
    });
  });

  describe("clamp", () => {
    it("clamps values below the minimum", () => {
      expect(clamp(-5, 0, 10)).toBe(0);
    });

    it("clamps values above the maximum", () => {
      expect(clamp(15, 0, 10)).toBe(10);
    });

    it("preserves values within the range", () => {
      expect(clamp(5, 0, 10)).toBe(5);
    });

    it("rejects invalid ranges", () => {
      expect(() => clamp(5, 10, 0)).toThrow(RangeError);
    });
  });

  describe("angle conversions", () => {
    it("converts radians to degrees", () => {
      expect(radiansToDegrees(Math.PI)).toBe(180);
    });

    it("converts degrees to radians", () => {
      expect(degreesToRadians(180)).toBe(Math.PI);
    });
  });

  describe("roundTo and formatNumber", () => {
    it("rounds to the requested decimal places", () => {
      expect(roundTo(3.14159, 2)).toBe(3.14);
    });

    it("formats without unnecessary trailing zeros", () => {
      expect(formatNumber(3.5, 3)).toBe("3.5");
    });

    it("rejects negative decimal places", () => {
      expect(() => roundTo(3.14, -1)).toThrow(RangeError);
    });
  });
});

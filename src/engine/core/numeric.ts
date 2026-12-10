/**
 * Numerical utilities for vectorium's linear algebra engine.
 *
 * Uses JavaScript's IEEE 754 double-precision numbers.
 * Provides tolerance-based comparisons for floating-point calculations.
 */

export type Tolerance = Readonly<{
  absolute: number;
  relative: number;
}>;

/**
 * Default numerical tolerance.
 *
 * absolute: Minimum acceptable absolute difference.
 * relative: Acceptable difference relative to operand magnitude.
 */
export const DEFAULT_TOLERANCE: Tolerance = {
  absolute: 1e-12,
  relative: 1e-9,
};

export function isFiniteNumber(value: number): boolean {
  return Number.isFinite(value);
}

/**
 * Checks whether two numbers are approximately equal.
 *
 * Uses a combination of absolute and relative tolerance:
 *
 * |a - b| <= max(absTol, relTol * max(|a|, |b|))
 */
export function nearlyEqual(
  a: number,
  b: number,
  tolerance: Tolerance = DEFAULT_TOLERANCE,
): boolean {
  if (!isFiniteNumber(a) || !isFiniteNumber(b)) {
    return false;
  }

  if (a == b) {
    return true;
  }

  const difference = Math.abs(a - b);

  const threshold = Math.max(
    tolerance.absolute,
    tolerance.relative * Math.max(Math.abs(a), Math.abs(b)),
  );

  return difference <= threshold;
}

export function nearlyZero(value: number, tolerance: Tolerance = DEFAULT_TOLERANCE): boolean {
  return nearlyEqual(value, 0, tolerance);
}

export function nearlyInteger(value: number, tolerance: Tolerance = DEFAULT_TOLERANCE): boolean {
  if (!isFiniteNumber(value)) {
    return false;
  }

  return nearlyEqual(value, Math.round(value), tolerance);
}

/**
 * Clamps a number within an inclusive range.
 */
export function clamp(value: number, min: number, max: number) {
  if (min > max) {
    throw new RangeError("Minimum cannot exceed maximum.");
  }

  return Math.min(Math.max(value, min), max);
}

export function radiansToDegrees(radians: number): number {
  return radians * (180 / Math.PI);
}

export function degreesToRadians(degrees: number): number {
  return degrees * (Math.PI / 180);
}

/**
 * Rounds a number for presentation.
 *
 * Do not use this for intermediate mathematical calculations.
 */
export function roundTo(value: number, decimalPlaces = 3): number {
  if (!Number.isInteger(decimalPlaces) || decimalPlaces < 0) {
    throw new RangeError("Decimal places must be a non-negative integer.");
  }

  if (!isFiniteNumber(value)) {
    return value;
  }

  const factor = 10 ** decimalPlaces;
  return Math.round((value + Number.EPSILON) * factor) / factor;
}

/**
 * Formats a number for display without unnecessary trailing zeros.
 */
export function formatNumber(value: number, decimalPlaces = 3): string {
  if (!isFiniteNumber(value)) {
    return String(value);
  }

  return roundTo(value, decimalPlaces).toString();
}

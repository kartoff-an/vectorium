import { clamp, nearlyZero } from "../core/numeric";

export type Vector2 = Readonly<{
  x: number;
  y: number;
}>;

export function createVector2(x: number, y: number): Vector2 {
  if (!Number.isFinite(x) || !Number.isFinite(y)) {
    throw new RangeError("Vector components must be finite numbers.");
  }

  return { x, y };
}

/**
 * Vector addition: a + b
 */
export function add(a: Vector2, b: Vector2): Vector2 {
  return {
    x: a.x + b.x,
    y: a.y + b.y,
  };
}

/**
 * Vector subtraction: a - b
 */
export function subtract(a: Vector2, b: Vector2): Vector2 {
  return {
    x: a.x - b.x,
    y: a.y - b.y,
  };
}

/**
 * Scalar multiplication: cv
 */
export function scale(v: Vector2, scalar: number): Vector2 {
  return {
    x: v.x * scalar,
    y: v.y * scalar,
  };
}

/**
 * Negates a vector: -v
 */
export function negate(v: Vector2): Vector2 {
  return scale(v, -1);
}

/**
 * Dot product: a · b
 */
export function dot(a: Vector2, b: Vector2): number {
  return a.x * b.x + a.y * b.y;
}

/**
 * Squared magnitude: ||v||²
 */
export function magnitudeSquared(v: Vector2): number {
  return dot(v, v);
}

/**
 * Euclidean magnitude: ||v||
 */
export function magnitude(v: Vector2): number {
  return Math.hypot(v.x, v.y);
}

/**
 * Normalizes a vector: v / ||v||
 */
export function normalize(v: Vector2): Vector2 {
  const mag = magnitude(v);

  if (nearlyZero(mag)) {
    throw new RangeError("Cannot normalize a zero vector.");
  }

  return {
    x: v.x / mag,
    y: v.y / mag,
  };
}

/**
 * Distance between two vectors: ||a - b||
 */
export function distance(a: Vector2, b: Vector2): number {
  return magnitude(subtract(a, b));
}

/**
 * Squared distance between two vectors.
 */
export function distanceSquared(a: Vector2, b: Vector2): number {
  return magnitudeSquared(subtract(a, b));
}

/**
 * 2D determinant / signed scalar cross product.
 *
 * det(a, b) = ax * by - ay * bx
 */
export function cross(a: Vector2, b: Vector2): number {
  return a.x * b.y - a.y * b.x;
}

/**
 * Angle relative to the positive x-axis, in radians.
 */
export function angle(v: Vector2): number {
  if (v.x === 0 && v.y === 0) {
    throw new RangeError("A zero vector has no defined direction.");
  }

  return Math.atan2(v.y, v.x);
}

/**
 * Angle between two vectors, in radians.
 */
export function angleBetween(a: Vector2, b: Vector2): number {
  const denominator = magnitude(a) * magnitude(b);

  if (nearlyZero(denominator)) {
    throw new RangeError("Cannot calculate the angle involving a zero vector.");
  }

  const cosine = dot(a, b) / denominator;

  return Math.acos(clamp(cosine, -1, 1));
}

/**
 * Projects vector a onto vector b.
 *
 * proj_b(a) = (a · b / b · b) b
 */
export function project(a: Vector2, b: Vector2): Vector2 {
  const denominator = magnitudeSquared(b);

  if (nearlyZero(denominator)) {
    throw new RangeError("Cannot project onto a zero vector.");
  }

  return scale(b, dot(a, b) / denominator);
}

/**
 * Checks whether two vectors are approximately equal.
 */
export function equals(a: Vector2, b: Vector2): boolean {
  return nearlyZero(a.x - b.x) && nearlyZero(a.y - b.y);
}

/**
 * Checks whether two vectors are approximately orthogonal.
 */
export function isOrthogonal(a: Vector2, b: Vector2): boolean {
  return nearlyZero(dot(a, b));
}

/**
 * Checks whether two vectors are approximately parallel.
 */
export function isParallel(a: Vector2, b: Vector2): boolean {
  if (nearlyZero(magnitude(a)) || nearlyZero(magnitude(b))) {
    return false;
  }

  return nearlyZero(cross(a, b));
}

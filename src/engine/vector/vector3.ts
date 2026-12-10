import { clamp, nearlyZero } from "../core/numeric";

export type Vector3 = Readonly<{
  x: number;
  y: number;
  z: number;
}>;

/**
 * Creates a 3D vector.
 */
export function createVector3(x: number, y: number, z: number): Vector3 {
  if (!Number.isFinite(x) || !Number.isFinite(y) || !Number.isFinite(z)) {
    throw new RangeError("Vector components must be finite numbers.");
  }

  return { x, y, z };
}

/**
 * Vector addition: a + b
 */
export function add(a: Vector3, b: Vector3): Vector3 {
  return {
    x: a.x + b.x,
    y: a.y + b.y,
    z: a.z + b.z,
  };
}

/**
 * Vector subtraction: a - b
 */
export function subtract(a: Vector3, b: Vector3): Vector3 {
  return {
    x: a.x - b.x,
    y: a.y - b.y,
    z: a.z - b.z,
  };
}

/**
 * Scalar multiplication: cv
 */
export function scale(v: Vector3, scalar: number): Vector3 {
  return {
    x: v.x * scalar,
    y: v.y * scalar,
    z: v.z * scalar,
  };
}

/**
 * Negates a vector: -v
 */
export function negate(v: Vector3): Vector3 {
  return scale(v, -1);
}

/**
 * Dot product: a · b
 */
export function dot(a: Vector3, b: Vector3): number {
  return a.x * b.x + a.y * b.y + a.z * b.z;
}

/**
 * Cross product: a × b
 */
export function cross(a: Vector3, b: Vector3): Vector3 {
  return {
    x: a.y * b.z - a.z * b.y,
    y: a.z * b.x - a.x * b.z,
    z: a.x * b.y - a.y * b.x,
  };
}

/**
 * Squared magnitude: ||v||²
 */
export function magnitudeSquared(v: Vector3): number {
  return dot(v, v);
}

/**
 * Euclidean magnitude: ||v||
 */
export function magnitude(v: Vector3): number {
  return Math.hypot(v.x, v.y, v.z);
}

/**
 * Normalizes a vector: v / ||v||
 */
export function normalize(v: Vector3): Vector3 {
  const mag = magnitude(v);

  if (nearlyZero(mag)) {
    throw new RangeError("Cannot normalize a zero vector.");
  }

  return scale(v, 1 / mag);
}

/**
 * Distance between two vectors: ||a - b||
 */
export function distance(a: Vector3, b: Vector3): number {
  return magnitude(subtract(a, b));
}

/**
 * Squared distance between two vectors.
 */
export function distanceSquared(a: Vector3, b: Vector3): number {
  return magnitudeSquared(subtract(a, b));
}

/**
 * Angle between two vectors, in radians.
 */
export function angleBetween(a: Vector3, b: Vector3): number {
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
export function project(a: Vector3, b: Vector3): Vector3 {
  const denominator = magnitudeSquared(b);

  if (nearlyZero(denominator)) {
    throw new RangeError("Cannot project onto a zero vector.");
  }

  return scale(b, dot(a, b) / denominator);
}

/**
 * Checks whether two vectors are approximately equal.
 */
export function equals(a: Vector3, b: Vector3): boolean {
  return nearlyZero(a.x - b.x) && nearlyZero(a.y - b.y) && nearlyZero(a.z - b.z);
}

/**
 * Checks whether two vectors are approximately orthogonal.
 */
export function isOrthogonal(a: Vector3, b: Vector3): boolean {
  return nearlyZero(dot(a, b));
}

/**
 * Checks whether two vectors are approximately parallel.
 */
export function isParallel(a: Vector3, b: Vector3): boolean {
  if (nearlyZero(magnitude(a)) || nearlyZero(magnitude(b))) {
    return false;
  }

  return nearlyZero(magnitude(cross(a, b)));
}

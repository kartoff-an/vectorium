import { describe, expect, it } from "vitest";

import {
  createVector2,
  add,
  subtract,
  scale,
  negate,
  dot,
  cross,
  magnitude,
  magnitudeSquared,
  normalize,
  distance,
  distanceSquared,
  angle,
  angleBetween,
  project,
  equals,
  isOrthogonal,
  isParallel,
} from "../vector/vector2";

describe("Vector2", () => {
  const a = createVector2(3, 4);
  const b = createVector2(1, 2);

  describe("construction", () => {
    it("creates a vector", () => {
      expect(createVector2(3, 4)).toEqual({ x: 3, y: 4 });
    });

    it("rejects non-finite components", () => {
      expect(() => createVector2(NaN, 0)).toThrow(RangeError);
    });
  });

  describe("arithmetic", () => {
    it("adds vectors", () => {
      expect(add(a, b)).toEqual({ x: 4, y: 6 });
    });

    it("subtracts vectors", () => {
      expect(subtract(a, b)).toEqual({ x: 2, y: 2 });
    });

    it("multiplies by a scalar", () => {
      expect(scale(a, 2)).toEqual({ x: 6, y: 8 });
    });

    it("negates a vector", () => {
      expect(negate(a)).toEqual({ x: -3, y: -4 });
    });
  });

  describe("magnitude and distance", () => {
    it("calculates magnitude", () => {
      expect(magnitude(a)).toBe(5);
    });

    it("calculates squared magnitude", () => {
      expect(magnitudeSquared(a)).toBe(25);
    });

    it("calculates distance", () => {
      expect(distance(a, b)).toBeCloseTo(Math.sqrt(8));
    });

    it("calculates squared distance", () => {
      expect(distanceSquared(a, b)).toBe(8);
    });
  });

  describe("dot and cross products", () => {
    it("calculates dot product", () => {
      expect(dot(a, b)).toBe(11);
    });

    it("calculates 2D cross product", () => {
      expect(cross(a, b)).toBe(2);
    });
  });

  describe("normalization", () => {
    it("produces a unit vector", () => {
      const result = normalize(a);

      expect(magnitude(result)).toBeCloseTo(1);
    });

    it("rejects a zero vector", () => {
      expect(() => normalize(createVector2(0, 0))).toThrow(RangeError);
    });
  });

  describe("angles", () => {
    it("calculates vector direction", () => {
      expect(angle(createVector2(1, 0))).toBe(0);
    });

    it("calculates angle between perpendicular vectors", () => {
      const result = angleBetween(createVector2(1, 0), createVector2(0, 1));

      expect(result).toBeCloseTo(Math.PI / 2);
    });

    it("rejects angles involving zero vectors", () => {
      expect(() => angleBetween(createVector2(0, 0), a)).toThrow(RangeError);
    });
  });

  describe("projection", () => {
    it("projects a vector onto another vector", () => {
      const result = project(createVector2(3, 4), createVector2(1, 0));

      expect(result.x).toBeCloseTo(3);
      expect(result.y).toBeCloseTo(0);
    });

    it("rejects projection onto a zero vector", () => {
      expect(() => project(a, createVector2(0, 0))).toThrow(RangeError);
    });
  });

  describe("geometric relationships", () => {
    it("recognizes approximately equal vectors", () => {
      expect(equals(a, createVector2(3, 4))).toBe(true);
    });

    it("recognizes orthogonal vectors", () => {
      expect(isOrthogonal(createVector2(1, 0), createVector2(0, 1))).toBe(true);
    });

    it("recognizes parallel vectors", () => {
      expect(isParallel(createVector2(2, 4), createVector2(1, 2))).toBe(true);
    });
  });
});

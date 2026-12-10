import { describe, expect, it } from "vitest";

import {
  createVector3,
  add,
  subtract,
  scale,
  negate,
  dot,
  cross,
  magnitudeSquared,
  magnitude,
  normalize,
  distance,
  distanceSquared,
  angleBetween,
  project,
  equals,
  isOrthogonal,
  isParallel,
} from "../vector/vector3";

describe("Vector3", () => {
  describe("createVector3", () => {
    it("creates a 3D vector", () => {
      expect(createVector3(1, 2, 3)).toEqual({
        x: 1,
        y: 2,
        z: 3,
      });
    });

    it("allows negative and zero components", () => {
      expect(createVector3(-1, 0, 5)).toEqual({
        x: -1,
        y: 0,
        z: 5,
      });
    });

    it("rejects non-finite components", () => {
      expect(() => createVector3(Infinity, 0, 0)).toThrow(RangeError);
      expect(() => createVector3(0, NaN, 0)).toThrow(RangeError);
      expect(() => createVector3(0, 0, -Infinity)).toThrow(RangeError);
    });
  });

  describe("arithmetic", () => {
    it("adds two vectors", () => {
      expect(add(createVector3(1, 2, 3), createVector3(4, 5, 6))).toEqual(createVector3(5, 7, 9));
    });

    it("subtracts two vectors", () => {
      expect(subtract(createVector3(5, 7, 9), createVector3(1, 2, 3))).toEqual(
        createVector3(4, 5, 6),
      );
    });

    it("scales a vector", () => {
      expect(scale(createVector3(1, 2, 3), 2)).toEqual(createVector3(2, 4, 6));
    });

    it("supports negative scalars", () => {
      expect(scale(createVector3(1, -2, 3), -2)).toEqual(createVector3(-2, 4, -6));
    });

    it("negates a vector", () => {
      expect(negate(createVector3(1, -2, 3))).toEqual(createVector3(-1, 2, -3));
    });
  });

  describe("dot product", () => {
    it("calculates the dot product", () => {
      expect(dot(createVector3(1, 2, 3), createVector3(4, 5, 6))).toBe(32);
    });

    it("returns zero for orthogonal vectors", () => {
      expect(dot(createVector3(1, 0, 0), createVector3(0, 1, 0))).toBe(0);
    });
  });

  describe("cross product", () => {
    it("calculates the cross product", () => {
      expect(cross(createVector3(1, 0, 0), createVector3(0, 1, 0))).toEqual(createVector3(0, 0, 1));
    });

    it("follows the anti-commutative property", () => {
      const a = createVector3(1, 2, 3);
      const b = createVector3(4, 5, 6);

      expect(cross(a, b)).toEqual(negate(cross(b, a)));
    });

    it("returns the zero vector for parallel vectors", () => {
      expect(cross(createVector3(1, 2, 3), createVector3(2, 4, 6))).toEqual(createVector3(0, 0, 0));
    });
  });

  describe("magnitude", () => {
    it("calculates squared magnitude", () => {
      expect(magnitudeSquared(createVector3(2, 3, 6))).toBe(49);
    });

    it("calculates magnitude", () => {
      expect(magnitude(createVector3(2, 3, 6))).toBe(7);
    });

    it("returns zero for the zero vector", () => {
      expect(magnitude(createVector3(0, 0, 0))).toBe(0);
    });
  });

  describe("normalize", () => {
    it("returns a unit vector", () => {
      const result = normalize(createVector3(2, 3, 6));

      expect(magnitude(result)).toBeCloseTo(1);
      expect(result.x).toBeCloseTo(2 / 7);
      expect(result.y).toBeCloseTo(3 / 7);
      expect(result.z).toBeCloseTo(6 / 7);
    });

    it("rejects the zero vector", () => {
      expect(() => normalize(createVector3(0, 0, 0))).toThrow(RangeError);
    });
  });

  describe("distance", () => {
    it("calculates distance between two vectors", () => {
      expect(distance(createVector3(1, 2, 3), createVector3(4, 6, 3))).toBe(5);
    });

    it("calculates squared distance", () => {
      expect(distanceSquared(createVector3(1, 2, 3), createVector3(4, 6, 3))).toBe(25);
    });
  });

  describe("angleBetween", () => {
    it("returns zero for vectors in the same direction", () => {
      expect(angleBetween(createVector3(1, 0, 0), createVector3(2, 0, 0))).toBeCloseTo(0);
    });

    it("returns PI / 2 for orthogonal vectors", () => {
      expect(angleBetween(createVector3(1, 0, 0), createVector3(0, 1, 0))).toBeCloseTo(Math.PI / 2);
    });

    it("returns PI for opposite vectors", () => {
      expect(angleBetween(createVector3(1, 0, 0), createVector3(-1, 0, 0))).toBeCloseTo(Math.PI);
    });

    it("rejects an angle involving the zero vector", () => {
      expect(() => angleBetween(createVector3(0, 0, 0), createVector3(1, 0, 0))).toThrow(
        RangeError,
      );
    });
  });

  describe("project", () => {
    it("projects a vector onto another vector", () => {
      expect(project(createVector3(3, 4, 0), createVector3(1, 0, 0))).toEqual(
        createVector3(3, 0, 0),
      );
    });

    it("rejects projection onto the zero vector", () => {
      expect(() => project(createVector3(1, 2, 3), createVector3(0, 0, 0))).toThrow(RangeError);
    });
  });

  describe("equals", () => {
    it("returns true for identical vectors", () => {
      expect(equals(createVector3(1, 2, 3), createVector3(1, 2, 3))).toBe(true);
    });

    it("returns true for approximately equal vectors", () => {
      expect(equals(createVector3(1, 2, 3), createVector3(1 + 1e-13, 2, 3))).toBe(true);
    });

    it("returns false for different vectors", () => {
      expect(equals(createVector3(1, 2, 3), createVector3(1, 2, 4))).toBe(false);
    });
  });

  describe("isOrthogonal", () => {
    it("identifies orthogonal vectors", () => {
      expect(isOrthogonal(createVector3(1, 0, 0), createVector3(0, 1, 0))).toBe(true);
    });

    it("returns false for non-orthogonal vectors", () => {
      expect(isOrthogonal(createVector3(1, 2, 3), createVector3(4, 5, 6))).toBe(false);
    });
  });

  describe("isParallel", () => {
    it("identifies parallel vectors", () => {
      expect(isParallel(createVector3(1, 2, 3), createVector3(2, 4, 6))).toBe(true);
    });

    it("identifies anti-parallel vectors", () => {
      expect(isParallel(createVector3(1, 2, 3), createVector3(-2, -4, -6))).toBe(true);
    });

    it("returns false for non-parallel vectors", () => {
      expect(isParallel(createVector3(1, 0, 0), createVector3(0, 1, 0))).toBe(false);
    });

    it("returns false when either vector is zero", () => {
      expect(isParallel(createVector3(0, 0, 0), createVector3(1, 2, 3))).toBe(false);
    });
  });
});

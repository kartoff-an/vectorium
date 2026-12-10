import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { constrainCameraToPlane, COORDINATE_PLANE_EXTENT } from "../coordinatePlane";

describe("constrainCameraToPlane", () => {
  it("keeps the visible area within the grid at the current zoom", () => {
    const camera = new THREE.OrthographicCamera(-6, 6, 6, -6, 0.1, 100);
    camera.position.set(100, -100, 10);
    camera.zoom = 2;

    constrainCameraToPlane(camera);

    const halfVisibleWidth = (camera.right - camera.left) / (2 * camera.zoom);
    const halfVisibleHeight = (camera.top - camera.bottom) / (2 * camera.zoom);

    expect(camera.position.x - halfVisibleWidth).toBeGreaterThanOrEqual(-COORDINATE_PLANE_EXTENT);
    expect(camera.position.x + halfVisibleWidth).toBeLessThanOrEqual(COORDINATE_PLANE_EXTENT);
    expect(camera.position.y - halfVisibleHeight).toBeGreaterThanOrEqual(-COORDINATE_PLANE_EXTENT);
    expect(camera.position.y + halfVisibleHeight).toBeLessThanOrEqual(COORDINATE_PLANE_EXTENT);
  });

  it("centers the camera when the viewport exceeds the grid bounds", () => {
    const camera = new THREE.OrthographicCamera(-60, 60, 60, -60, 0.1, 100);
    camera.position.set(20, -20, 10);

    constrainCameraToPlane(camera);

    expect(camera.position.x).toBeCloseTo(0);
    expect(camera.position.y).toBeCloseTo(0);
  });
});

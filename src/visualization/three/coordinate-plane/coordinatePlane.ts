import * as THREE from "three";
import { getThemeColor } from "../../../theme/colors";

export type CoordinatePlane = {
  scene: THREE.Scene;
  camera: THREE.OrthographicCamera;
  grid: THREE.Group;
};

export const COORDINATE_PLANE_EXTENT = 50;
const GRID_SPACING = 1;
const DEFAULT_VIEW_TOLERANCE = 1e-6;

export function createCoordinatePlane(aspectRatio: number): CoordinatePlane {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(getThemeColor("ink"));

  const visibleHeight = 12;
  const visibleWidth = visibleHeight * aspectRatio;

  const camera = new THREE.OrthographicCamera(
    -visibleWidth / 2,
    visibleWidth / 2,
    visibleHeight / 2,
    -visibleHeight / 2,
    0.1,
    100,
  );

  camera.position.set(0, 0, 10);
  camera.lookAt(0, 0, 0);

  const grid = new THREE.Group();

  // Grid lines
  const gridPositions: number[] = [];

  for (
    let coordinate = -COORDINATE_PLANE_EXTENT;
    coordinate <= COORDINATE_PLANE_EXTENT;
    coordinate += GRID_SPACING
  ) {
    // Vertical line
    gridPositions.push(
      coordinate,
      -COORDINATE_PLANE_EXTENT,
      0,
      coordinate,
      COORDINATE_PLANE_EXTENT,
      0,
    );

    // Horizontal line
    gridPositions.push(
      -COORDINATE_PLANE_EXTENT,
      coordinate,
      0,
      COORDINATE_PLANE_EXTENT,
      coordinate,
      0,
    );
  }

  const gridGeometry = new THREE.BufferGeometry();
  gridGeometry.setAttribute("position", new THREE.Float32BufferAttribute(gridPositions, 3));

  const gridMaterial = new THREE.LineBasicMaterial({
    color: getThemeColor("line"),
    transparent: true,
    opacity: 0.65,
  });

  const gridLines = new THREE.LineSegments(gridGeometry, gridMaterial);

  grid.add(gridLines);

  // Coordinate axes
  const axisPositions = [
    -COORDINATE_PLANE_EXTENT,
    0,
    0,
    COORDINATE_PLANE_EXTENT,
    0,
    0,

    0,
    -COORDINATE_PLANE_EXTENT,
    0,
    0,
    COORDINATE_PLANE_EXTENT,
    0,
  ];

  const axisGeometry = new THREE.BufferGeometry();
  axisGeometry.setAttribute("position", new THREE.Float32BufferAttribute(axisPositions, 3));

  const axisMaterial = new THREE.LineBasicMaterial({
    color: getThemeColor("muted"),
    transparent: true,
    opacity: 0.9,
  });

  const axes = new THREE.LineSegments(axisGeometry, axisMaterial);
  axes.position.z = 0.01;

  grid.add(axes);
  scene.add(grid);

  return { scene, camera, grid };
}

export function resizeCoordinatePlane(
  camera: THREE.OrthographicCamera,
  width: number,
  height: number,
): void {
  if (width <= 0 || height <= 0) {
    return;
  }

  const aspectRatio = width / height;
  const visibleHeight = 12;
  const visibleWidth = visibleHeight * aspectRatio;

  camera.left = -visibleWidth / 2;
  camera.right = visibleWidth / 2;
  camera.top = visibleHeight / 2;
  camera.bottom = -visibleHeight / 2;

  camera.updateProjectionMatrix();
  constrainCameraToPlane(camera);
}

export function constrainCameraToPlane(camera: THREE.OrthographicCamera): void {
  const halfVisibleWidth = (camera.right - camera.left) / (2 * camera.zoom);
  const halfVisibleHeight = (camera.top - camera.bottom) / (2 * camera.zoom);
  const maxCameraX = Math.max(0, COORDINATE_PLANE_EXTENT - halfVisibleWidth);
  const maxCameraY = Math.max(0, COORDINATE_PLANE_EXTENT - halfVisibleHeight);

  camera.position.x = THREE.MathUtils.clamp(camera.position.x, -maxCameraX, maxCameraX);
  camera.position.y = THREE.MathUtils.clamp(camera.position.y, -maxCameraY, maxCameraY);
  camera.updateMatrixWorld();
}

export function resetCoordinatePlane(camera: THREE.OrthographicCamera): void {
  camera.position.set(0, 0, 10);
  camera.zoom = 1;
  camera.lookAt(0, 0, 0);
  camera.updateProjectionMatrix();
  camera.updateMatrixWorld();
}

export function animateCoordinatePlaneToDefault(
  camera: THREE.OrthographicCamera,
  render: () => void,
  duration = 360,
): () => void {
  const startPosition = camera.position.clone();
  const startZoom = camera.zoom;
  const startTime = performance.now();
  let animationFrame: number | null = null;
  let cancelled = false;

  const animate: FrameRequestCallback = (time) => {
    if (cancelled) {
      return;
    }

    const progress = Math.min((time - startTime) / duration, 1);
    const easedProgress =
      progress < 0.5 ? 4 * progress ** 3 : 1 - Math.pow(-2 * progress + 2, 3) / 2;

    camera.position.set(
      THREE.MathUtils.lerp(startPosition.x, 0, easedProgress),
      THREE.MathUtils.lerp(startPosition.y, 0, easedProgress),
      THREE.MathUtils.lerp(startPosition.z, 10, easedProgress),
    );
    camera.zoom = THREE.MathUtils.lerp(startZoom, 1, easedProgress);
    camera.updateProjectionMatrix();
    constrainCameraToPlane(camera);
    render();

    if (progress < 1) {
      animationFrame = requestAnimationFrame(animate);
      return;
    }

    resetCoordinatePlane(camera);
    render();
    animationFrame = null;
  };

  animationFrame = requestAnimationFrame(animate);

  return () => {
    cancelled = true;

    if (animationFrame !== null) {
      cancelAnimationFrame(animationFrame);
    }
  };
}

export function isCoordinatePlaneAtDefaultView(camera: THREE.OrthographicCamera): boolean {
  return (
    Math.abs(camera.position.x) <= DEFAULT_VIEW_TOLERANCE &&
    Math.abs(camera.position.y) <= DEFAULT_VIEW_TOLERANCE &&
    Math.abs(camera.zoom - 1) <= DEFAULT_VIEW_TOLERANCE
  );
}

import * as THREE from "three";

export type CoordinatePlane = {
  scene: THREE.Scene;
  camera: THREE.OrthographicCamera;
  grid: THREE.Group;
};

export const COORDINATE_PLANE_EXTENT = 50;
const GRID_SPACING = 1;

export function createCoordinatePlane(aspectRatio: number): CoordinatePlane {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color("#101116");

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
    color: "#30323d",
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
    color: "#9999a5",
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

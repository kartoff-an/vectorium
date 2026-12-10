import * as THREE from "three";
import { constrainCameraToPlane } from "../coordinate-plane/coordinatePlane";

const MIN_ZOOM = 0.5;
const MAX_ZOOM = 4;
const WHEEL_ZOOM_SENSITIVITY = 0.001;

type TouchPoint = {
  x: number;
  y: number;
};

export function attachPlaneZoom(
  canvas: HTMLCanvasElement,
  camera: THREE.OrthographicCamera,
  render: () => void,
): () => void {
  const activeTouches = new Map<number, TouchPoint>();
  const originalTouchAction = canvas.style.touchAction;
  let previousPinchDistance = 0;

  const zoomBy = (factor: number) => {
    const zoom = THREE.MathUtils.clamp(camera.zoom * factor, MIN_ZOOM, MAX_ZOOM);

    if (zoom === camera.zoom) {
      return;
    }

    camera.zoom = zoom;
    camera.updateProjectionMatrix();
    constrainCameraToPlane(camera);
    render();
  };

  const getPinchDistance = (): number => {
    const [first, second] = activeTouches.values();

    if (!first || !second) {
      return 0;
    }

    return Math.hypot(first.x - second.x, first.y - second.y);
  };

  const handleWheel = (event: WheelEvent) => {
    event.preventDefault();
    zoomBy(Math.exp(-event.deltaY * WHEEL_ZOOM_SENSITIVITY));
  };

  const handlePointerDown = (event: PointerEvent) => {
    if (event.pointerType !== "touch") {
      return;
    }

    activeTouches.set(event.pointerId, { x: event.clientX, y: event.clientY });
    previousPinchDistance = getPinchDistance();
  };

  const handlePointerMove = (event: PointerEvent) => {
    if (event.pointerType !== "touch" || !activeTouches.has(event.pointerId)) {
      return;
    }

    activeTouches.set(event.pointerId, { x: event.clientX, y: event.clientY });

    const pinchDistance = getPinchDistance();

    if (previousPinchDistance > 0 && pinchDistance > 0) {
      zoomBy(pinchDistance / previousPinchDistance);
    }

    previousPinchDistance = pinchDistance;
  };

  const handlePointerEnd = (event: PointerEvent) => {
    if (event.pointerType !== "touch") {
      return;
    }

    activeTouches.delete(event.pointerId);
    previousPinchDistance = getPinchDistance();
  };

  canvas.style.touchAction = "none";
  canvas.addEventListener("wheel", handleWheel, { passive: false });
  canvas.addEventListener("pointerdown", handlePointerDown);
  canvas.addEventListener("pointermove", handlePointerMove);
  canvas.addEventListener("pointerup", handlePointerEnd);
  canvas.addEventListener("pointercancel", handlePointerEnd);

  return () => {
    canvas.style.touchAction = originalTouchAction;
    canvas.removeEventListener("wheel", handleWheel);
    canvas.removeEventListener("pointerdown", handlePointerDown);
    canvas.removeEventListener("pointermove", handlePointerMove);
    canvas.removeEventListener("pointerup", handlePointerEnd);
    canvas.removeEventListener("pointercancel", handlePointerEnd);
  };
}

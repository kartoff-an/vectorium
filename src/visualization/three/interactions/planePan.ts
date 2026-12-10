import * as THREE from "three";
import { constrainCameraToPlane } from "../coordinate-plane/coordinatePlane";

type PointerPosition = {
  x: number;
  y: number;
};

export function attachPlanePan(
  canvas: HTMLCanvasElement,
  camera: THREE.OrthographicCamera,
  render: () => void,
): () => void {
  const activePointers = new Map<number, PointerPosition>();

  const handlePointerDown = (event: PointerEvent) => {
    if (event.pointerType !== "touch" && event.button !== 0) {
      return;
    }

    activePointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    canvas.setPointerCapture(event.pointerId);
  };

  const handlePointerMove = (event: PointerEvent) => {
    const previousPosition = activePointers.get(event.pointerId);

    if (!previousPosition) {
      return;
    }

    activePointers.set(event.pointerId, { x: event.clientX, y: event.clientY });

    if (activePointers.size !== 1) {
      return;
    }

    const bounds = canvas.getBoundingClientRect();

    if (bounds.width <= 0 || bounds.height <= 0) {
      return;
    }

    const worldUnitsPerPixelX = (camera.right - camera.left) / (camera.zoom * bounds.width);
    const worldUnitsPerPixelY = (camera.top - camera.bottom) / (camera.zoom * bounds.height);

    camera.position.x -= (event.clientX - previousPosition.x) * worldUnitsPerPixelX;
    camera.position.y += (event.clientY - previousPosition.y) * worldUnitsPerPixelY;
    constrainCameraToPlane(camera);
    render();
  };

  const handlePointerEnd = (event: PointerEvent) => {
    activePointers.delete(event.pointerId);
  };

  canvas.addEventListener("pointerdown", handlePointerDown);
  canvas.addEventListener("pointermove", handlePointerMove);
  canvas.addEventListener("pointerup", handlePointerEnd);
  canvas.addEventListener("pointercancel", handlePointerEnd);

  return () => {
    canvas.removeEventListener("pointerdown", handlePointerDown);
    canvas.removeEventListener("pointermove", handlePointerMove);
    canvas.removeEventListener("pointerup", handlePointerEnd);
    canvas.removeEventListener("pointercancel", handlePointerEnd);
  };
}

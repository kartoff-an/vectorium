import * as THREE from "three";
import { COORDINATE_PLANE_EXTENT } from "./coordinatePlane";
import { renderLatex } from "../shared/latexRenderer";

const MIN_LABEL_SPACING_PX = 44;
const LABEL_EDGE_MARGIN_PX = 22;
const LABEL_AXIS_OFFSET_PX = 10;

type CoordinateLabels = {
  update: () => void;
  dispose: () => void;
};

function getLabelStep(unitsPerPixel: number): number {
  const requiredStep = Math.max(1, unitsPerPixel * MIN_LABEL_SPACING_PX);
  const magnitude = 10 ** Math.floor(Math.log10(requiredStep));
  const normalizedStep = requiredStep / magnitude;
  const multiplier =
    normalizedStep <= 1 ? 1 : normalizedStep <= 2 ? 2 : normalizedStep <= 5 ? 5 : 10;

  return Math.max(1, multiplier * magnitude);
}

function getTicks(minimum: number, maximum: number, step: number): number[] {
  const ticks: number[] = [];

  for (
    let value = Math.ceil(minimum / step) * step;
    value <= maximum + step * 1e-10;
    value += step
  ) {
    ticks.push(Number(value.toPrecision(10)));
  }

  return ticks;
}

export function createCoordinateLabels(
  container: HTMLElement,
  camera: THREE.OrthographicCamera,
): CoordinateLabels {
  const overlay = document.createElement("div");
  overlay.setAttribute("aria-hidden", "true");
  Object.assign(overlay.style, {
    position: "absolute",
    inset: "0",
    overflow: "hidden",
    pointerEvents: "none",
    zIndex: "var(--z-index-coordinate-labels)",
  });
  container.appendChild(overlay);

  const elements = new Map<string, HTMLSpanElement>();

  const update = () => {
    const width = container.clientWidth;
    const height = container.clientHeight;

    if (width <= 0 || height <= 0) {
      return;
    }

    const halfVisibleWidth = (camera.right - camera.left) / (2 * camera.zoom);
    const halfVisibleHeight = (camera.top - camera.bottom) / (2 * camera.zoom);
    const left = camera.position.x - halfVisibleWidth;
    const right = camera.position.x + halfVisibleWidth;
    const bottom = camera.position.y - halfVisibleHeight;
    const top = camera.position.y + halfVisibleHeight;
    const unitsPerPixelX = (right - left) / width;
    const unitsPerPixelY = (top - bottom) / height;
    const xAxisVisible = bottom <= 0 && top >= 0;
    const yAxisVisible = left <= 0 && right >= 0;
    const xAxisScreenY = ((top - 0) / (top - bottom)) * height;
    const yAxisScreenX = ((0 - left) / (right - left)) * width;
    const xLabelY = xAxisVisible
      ? unitsPerPixelY * (xAxisScreenY > height / 2 ? LABEL_AXIS_OFFSET_PX : -LABEL_AXIS_OFFSET_PX)
      : bottom > 0
        ? bottom + unitsPerPixelY * LABEL_EDGE_MARGIN_PX
        : top - unitsPerPixelY * LABEL_EDGE_MARGIN_PX;
    const yLabelX = yAxisVisible
      ? unitsPerPixelX * (yAxisScreenX < width / 2 ? LABEL_AXIS_OFFSET_PX : -LABEL_AXIS_OFFSET_PX)
      : left > 0
        ? left + unitsPerPixelX * LABEL_EDGE_MARGIN_PX
        : right - unitsPerPixelX * LABEL_EDGE_MARGIN_PX;
    const xMin = Math.max(-COORDINATE_PLANE_EXTENT, left);
    const xMax = Math.min(COORDINATE_PLANE_EXTENT, right);
    const yMin = Math.max(-COORDINATE_PLANE_EXTENT, bottom);
    const yMax = Math.min(COORDINATE_PLANE_EXTENT, top);
    const activeKeys = new Set<string>();

    const showLabel = (axis: "x" | "y", value: number, x: number, y: number) => {
      const key = `${axis}:${value}`;
      let element = elements.get(key);

      if (!element) {
        element = document.createElement("span");
        Object.assign(element.style, {
          position: "absolute",
          borderRadius: "var(--radius-coordinate-label)",
          background: "var(--color-coordinate-label-background)",
          color: "var(--color-coordinate-label)",
          fontSize: "var(--text-coordinate-label)",
          lineHeight: "normal",
          whiteSpace: "nowrap",
          transform: "translate(-50%, -50%)",
        });
        renderLatex(String(value), element);
        elements.set(key, element);
        overlay.appendChild(element);
      }

      element.style.left = `${x}px`;
      element.style.top = `${y}px`;
      element.style.display = "block";
      activeKeys.add(key);
    };

    for (const value of getTicks(xMin, xMax, getLabelStep(unitsPerPixelX))) {
      if (value === 0) {
        continue;
      }

      const x = ((value - left) / (right - left)) * width;

      if (x >= LABEL_EDGE_MARGIN_PX && x <= width - LABEL_EDGE_MARGIN_PX) {
        const y = ((top - xLabelY) / (top - bottom)) * height;
        showLabel("x", value, x, y);
      }
    }

    for (const value of getTicks(yMin, yMax, getLabelStep(unitsPerPixelY))) {
      const y = ((top - value) / (top - bottom)) * height;

      if (y >= LABEL_EDGE_MARGIN_PX && y <= height - LABEL_EDGE_MARGIN_PX) {
        const x = ((yLabelX - left) / (right - left)) * width;
        showLabel("y", value, x, y);
      }
    }

    for (const [key, element] of elements) {
      if (!activeKeys.has(key)) {
        element.style.display = "none";
      }
    }
  };

  return {
    update,
    dispose: () => overlay.remove(),
  };
}

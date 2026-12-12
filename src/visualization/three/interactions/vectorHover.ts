import * as THREE from "three";
import { magnitude, type Vector2 } from "@engine/vector/vector2";
import { getThemeColor } from "../../../theme/colors";
import { renderLatex } from "../shared/latexRenderer";

export type HoverableVector = {
  id: string;
  label: string;
  vector: Vector2;
  arrow: THREE.Group;
};

export type VectorHover = {
  setVectors: (vectors: readonly HoverableVector[]) => void;
  update: () => void;
  dispose: () => void;
};

const SVG_NAMESPACE = "http://www.w3.org/2000/svg";

export function createVectorHover(
  canvas: HTMLCanvasElement,
  container: HTMLElement,
  camera: THREE.OrthographicCamera,
  vectors: readonly HoverableVector[],
): VectorHover {
  const highlight = document.createElementNS(SVG_NAMESPACE, "svg");
  highlight.setAttribute("aria-hidden", "true");
  Object.assign(highlight.style, {
    position: "absolute",
    inset: "0",
    width: "100%",
    height: "100%",
    display: "none",
    pointerEvents: "none",
    zIndex: "var(--z-index-vector-hover)",
  });

  const shaftHighlight = document.createElementNS(SVG_NAMESPACE, "line");
  shaftHighlight.setAttribute("stroke", getThemeColor("highlight"));
  shaftHighlight.setAttribute("stroke-opacity", "0.35");
  shaftHighlight.setAttribute("stroke-width", "5");
  shaftHighlight.setAttribute("stroke-linecap", "round");

  const headHighlight = document.createElementNS(SVG_NAMESPACE, "path");
  headHighlight.setAttribute("fill", "none");
  headHighlight.setAttribute("stroke", getThemeColor("highlight"));
  headHighlight.setAttribute("stroke-opacity", "0.35");
  headHighlight.setAttribute("stroke-width", "4");
  headHighlight.setAttribute("stroke-linecap", "round");
  headHighlight.setAttribute("stroke-linejoin", "round");

  const pointHighlight = document.createElementNS(SVG_NAMESPACE, "circle");
  pointHighlight.setAttribute("fill", "none");
  pointHighlight.setAttribute("stroke", getThemeColor("highlight"));
  pointHighlight.setAttribute("stroke-opacity", "0.35");
  pointHighlight.setAttribute("stroke-width", "4");

  highlight.append(shaftHighlight, headHighlight, pointHighlight);

  const tooltip = document.createElement("div");
  tooltip.setAttribute("role", "tooltip");
  tooltip.hidden = true;
  Object.assign(tooltip.style, {
    position: "absolute",
    padding: "var(--spacing-tooltip-y) var(--spacing-tooltip-x)",
    border: "1px solid var(--color-tooltip-border)",
    borderRadius: "var(--radius-tooltip)",
    background: "var(--color-tooltip-background)",
    color: "var(--color-paper)",
    fontSize: "var(--text-tooltip)",
    whiteSpace: "nowrap",
    transform: "translate(-50%, -100%)",
    pointerEvents: "none",
    zIndex: "var(--z-index-vector-tooltip)",
  });
  container.append(highlight, tooltip);

  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  const originalCursor = canvas.style.cursor;
  const vectorByObject = new Map<THREE.Object3D, HoverableVector>();
  let activeVectors = [...vectors];
  let pointerPosition: { x: number; y: number } | null = null;
  let hoveredVector: HoverableVector | null = null;

  const setVectors = (nextVectors: readonly HoverableVector[]) => {
    activeVectors = [...nextVectors];
    vectorByObject.clear();

    for (const vector of activeVectors) {
      vector.arrow.traverse((object) => vectorByObject.set(object, vector));
    }

    if (hoveredVector && !activeVectors.some(({ id }) => id === hoveredVector?.id)) {
      hide();
    } else {
      hoveredVector = null;
    }
  };

  const projectPoint = (x: number, y: number) => new THREE.Vector3(x, y, 0.02).project(camera);

  const updateHighlight = (width: number, height: number, vector: Vector2) => {
    const origin = projectPoint(0, 0);
    const tip = projectPoint(vector.x, vector.y);
    highlight.setAttribute("viewBox", `0 0 ${width} ${height}`);

    if (vector.x === 0 && vector.y === 0) {
      shaftHighlight.setAttribute("display", "none");
      headHighlight.setAttribute("display", "none");
      pointHighlight.setAttribute("display", "inline");
      pointHighlight.setAttribute("cx", String(origin.x * 0.5 * width + width / 2));
      pointHighlight.setAttribute("cy", String(-origin.y * 0.5 * height + height / 2));
      pointHighlight.setAttribute("r", "7");
      return;
    }

    shaftHighlight.removeAttribute("display");
    headHighlight.removeAttribute("display");
    pointHighlight.setAttribute("display", "none");

    const length = magnitude(vector);
    const headLength = Math.min(0.22, length * 0.25);
    const headWidth = Math.min(0.12, length * 0.14);
    const directionX = vector.x / length;
    const directionY = vector.y / length;
    const baseX = directionX * (length - headLength);
    const baseY = directionY * (length - headLength);
    const perpendicularX = -directionY * headWidth * 0.5;
    const perpendicularY = directionX * headWidth * 0.5;
    const leftHead = projectPoint(baseX + perpendicularX, baseY + perpendicularY);
    const rightHead = projectPoint(baseX - perpendicularX, baseY - perpendicularY);
    const toScreenX = (value: number) => (value * 0.5 + 0.5) * width;
    const toScreenY = (value: number) => (-value * 0.5 + 0.5) * height;

    shaftHighlight.setAttribute("x1", String(toScreenX(origin.x)));
    shaftHighlight.setAttribute("y1", String(toScreenY(origin.y)));
    shaftHighlight.setAttribute("x2", String(toScreenX(tip.x)));
    shaftHighlight.setAttribute("y2", String(toScreenY(tip.y)));
    headHighlight.setAttribute(
      "d",
      `M ${toScreenX(tip.x)} ${toScreenY(tip.y)} L ${toScreenX(leftHead.x)} ${toScreenY(leftHead.y)} M ${toScreenX(tip.x)} ${toScreenY(tip.y)} L ${toScreenX(rightHead.x)} ${toScreenY(rightHead.y)}`,
    );
  };

  const hide = () => {
    hoveredVector = null;
    highlight.style.display = "none";
    tooltip.hidden = true;
    canvas.style.cursor = originalCursor;
  };

  const update = () => {
    if (!pointerPosition) {
      hide();
      return;
    }

    const bounds = canvas.getBoundingClientRect();

    if (bounds.width <= 0 || bounds.height <= 0) {
      hide();
      return;
    }

    pointer.set(
      ((pointerPosition.x - bounds.left) / bounds.width) * 2 - 1,
      -((pointerPosition.y - bounds.top) / bounds.height) * 2 + 1,
    );
    camera.updateMatrixWorld();
    raycaster.params.Line.threshold =
      ((camera.top - camera.bottom) / (camera.zoom * bounds.height)) * 6;
    raycaster.setFromCamera(pointer, camera);

    const intersections = raycaster.intersectObjects(
      activeVectors.map(({ arrow }) => arrow),
      true,
    );
    let activeVector: HoverableVector | null = null;

    for (const intersection of intersections) {
      let object: THREE.Object3D | null = intersection.object;

      while (object && !activeVector) {
        activeVector = vectorByObject.get(object) ?? null;
        object = object.parent;
      }

      if (activeVector) {
        break;
      }
    }

    if (!activeVector) {
      hide();
      return;
    }

    if (hoveredVector !== activeVector) {
      tooltip.replaceChildren();
      renderLatex(
        `\\boldsymbol{${activeVector.label}}=\\begin{bmatrix}${activeVector.vector.x}\\\\${activeVector.vector.y}\\end{bmatrix}`,
        tooltip,
      );
      hoveredVector = activeVector;
    }

    highlight.style.display = "block";
    updateHighlight(bounds.width, bounds.height, activeVector.vector);

    const tip = projectPoint(activeVector.vector.x, activeVector.vector.y);
    const tipX = (tip.x * 0.5 + 0.5) * bounds.width;
    const tipY = (-tip.y * 0.5 + 0.5) * bounds.height;
    tooltip.style.left = `${THREE.MathUtils.clamp(tipX, 56, bounds.width - 56)}px`;
    tooltip.style.top = `${THREE.MathUtils.clamp(tipY - 12, 36, bounds.height - 12)}px`;
    tooltip.hidden = false;
    canvas.style.cursor = "pointer";
  };

  const handlePointerMove = (event: PointerEvent) => {
    if (event.pointerType === "touch") {
      pointerPosition = null;
      update();
      return;
    }

    pointerPosition = { x: event.clientX, y: event.clientY };
    update();
  };

  const handlePointerLeave = () => {
    pointerPosition = null;
    update();
  };

  canvas.addEventListener("pointermove", handlePointerMove);
  canvas.addEventListener("pointerleave", handlePointerLeave);

  return {
    setVectors,
    update,
    dispose: () => {
      canvas.removeEventListener("pointermove", handlePointerMove);
      canvas.removeEventListener("pointerleave", handlePointerLeave);
      highlight.remove();
      tooltip.remove();
      canvas.style.cursor = originalCursor;
    },
  };
}

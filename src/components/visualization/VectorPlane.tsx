import * as THREE from "three";
import { useEffect, useRef } from "react";
import { Crosshair } from "lucide-react";
import type { Vector2 } from "@engine/vector/vector2";
import {
  animateCoordinatePlaneToDefault,
  createCoordinatePlane,
  isCoordinatePlaneAtDefaultView,
  resizeCoordinatePlane,
} from "@visualization/three/coordinate-plane/coordinatePlane";
import { createCoordinateLabels } from "@visualization/three/coordinate-plane/coordinateLabels";
import { attachPlanePan } from "@visualization/three/interactions/planePan";
import { attachPlaneZoom } from "@visualization/three/interactions/planeZoom";
import {
  createVectorHover,
  type HoverableVector,
} from "@visualization/three/interactions/vectorHover";
import { createVectorArrow } from "@visualization/three/vector/vectorRenderer";
import "./VectorPlane.css";

export type VectorPlaneVector = Vector2 & {
  id: string;
  label: string;
  color?: THREE.ColorRepresentation;
};

type VectorPlaneProps = {
  vectors: readonly VectorPlaneVector[];
};

const VECTOR_COLORS: THREE.ColorRepresentation[] = ["#f0a45f", "#a78bfa", "#62c5d8", "#e9d36b"];

export default function VectorPlane({ vectors }: VectorPlaneProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const autoCenterButtonRef = useRef<HTMLButtonElement>(null);
  const cameraRef = useRef<THREE.OrthographicCamera | null>(null);
  const renderRef = useRef<(() => void) | null>(null);
  const cancelCenteringRef = useRef<(() => void) | null>(null);

  const handleAutoCenter = () => {
    const camera = cameraRef.current;
    const render = renderRef.current;

    if (!camera || !render) {
      return;
    }

    cancelCenteringRef.current?.();
    cancelCenteringRef.current = animateCoordinatePlaneToDefault(camera, render);
  };

  useEffect(() => {
    const container = containerRef.current;

    if (!container) {
      return;
    }

    const width = container.clientWidth;
    const height = container.clientHeight;

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.domElement.classList.add("vector-plane__canvas");

    container.appendChild(renderer.domElement);

    const { scene, camera } = createCoordinatePlane(width / height);
    cameraRef.current = camera;
    const vectorArrows: HoverableVector[] = vectors.map((vector, index) => {
      const arrow = createVectorArrow(
        vector,
        vector.color ?? VECTOR_COLORS[index % VECTOR_COLORS.length],
      );
      arrow.position.z = 0.01;
      scene.add(arrow);

      return {
        id: vector.id,
        label: vector.label,
        vector,
        arrow,
      };
    });
    const coordinateLabels = createCoordinateLabels(container, camera);

    const vectorHover = createVectorHover(renderer.domElement, container, camera, vectorArrows);

    const render = () => {
      renderer.render(scene, camera);
      coordinateLabels.update();
      vectorHover.update();

      const autoCenterButton = autoCenterButtonRef.current;

      if (autoCenterButton) {
        const visible = !isCoordinatePlaneAtDefaultView(camera);

        if (autoCenterButton.dataset.visible !== String(visible)) {
          autoCenterButton.dataset.visible = String(visible);
          autoCenterButton.setAttribute("aria-hidden", String(!visible));
          autoCenterButton.tabIndex = visible ? 0 : -1;
        }
      }
    };
    renderRef.current = render;

    const detachPlaneZoom = attachPlaneZoom(renderer.domElement, camera, render);
    const detachPlanePan = attachPlanePan(renderer.domElement, camera, render);
    const cancelCenteringOnInput = () => {
      cancelCenteringRef.current?.();
      cancelCenteringRef.current = null;
    };

    renderer.domElement.addEventListener("pointerdown", cancelCenteringOnInput);
    renderer.domElement.addEventListener("wheel", cancelCenteringOnInput);

    render();

    const resizeObserver = new ResizeObserver((entries) => {
      const entry = entries[0];

      if (!entry) {
        return;
      }

      const { width, height } = entry.contentRect;

      if (width <= 0 || height <= 0) {
        return;
      }

      renderer.setSize(width, height);
      resizeCoordinatePlane(camera, width, height);
      render();
    });

    resizeObserver.observe(container);

    return () => {
      resizeObserver.disconnect();
      renderer.domElement.removeEventListener("pointerdown", cancelCenteringOnInput);
      renderer.domElement.removeEventListener("wheel", cancelCenteringOnInput);
      cancelCenteringRef.current?.();
      cancelCenteringRef.current = null;
      detachPlanePan();
      detachPlaneZoom();
      vectorHover.dispose();
      coordinateLabels.dispose();
      cameraRef.current = null;
      renderRef.current = null;

      renderer.dispose();
      for (const { arrow } of vectorArrows) {
        scene.remove(arrow);
        arrow.traverse((object) => {
          if (object instanceof THREE.Line || object instanceof THREE.Mesh) {
            object.geometry.dispose();

            if (Array.isArray(object.material)) {
              object.material.forEach((material) => material.dispose());
            } else {
              object.material.dispose();
            }
          }
        });
      }

      scene.traverse((object) => {
        if (object instanceof THREE.LineSegments) {
          object.geometry.dispose();

          if (Array.isArray(object.material)) {
            object.material.forEach((material) => material.dispose());
          } else {
            object.material.dispose();
          }
        }
      });

      if (renderer.domElement.parentElement === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [vectors]);

  return (
    <div ref={containerRef} className="relative h-full min-h-0 w-full min-w-0 overflow-hidden">
      <button
        ref={autoCenterButtonRef}
        type="button"
        onClick={handleAutoCenter}
        className="auto-center-button absolute bottom-4 right-4 z-10 inline-flex items-center gap-2 rounded-md border border-line bg-surface px-3 py-2 text-sm text-paper shadow-lg hover:bg-surface-raised focus-visible:outline-2 focus-visible:outline-vector-orange"
        aria-label="Auto center the plane"
        aria-hidden="true"
        tabIndex={-1}
        title="Auto center"
        data-visible="false"
      >
        <Crosshair size={16} aria-hidden="true" />
      </button>
    </div>
  );
}

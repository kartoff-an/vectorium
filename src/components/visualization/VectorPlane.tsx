import * as THREE from "three";
import { useEffect, useRef } from "react";
import type { Vector2 } from "@engine/vector/vector2";
import {
  createCoordinatePlane,
  resizeCoordinatePlane,
} from "@visualization/three/coordinate-plane/coordinatePlane";
import { createCoordinateLabels } from "@visualization/three/coordinate-plane/coordinateLabels";
import { attachPlanePan } from "@visualization/three/interactions/planePan";
import { attachPlaneZoom } from "@visualization/three/interactions/planeZoom";
import { createVectorHover } from "@visualization/three/interactions/vectorHover";
import { createVectorArrow } from "@visualization/three/vector/vectorRenderer";

type VectorPlaneProps = {
  vector?: Vector2;
};

export default function VectorPlane({ vector = { x: 3, y: 2 } }: VectorPlaneProps) {
  const containerRef = useRef<HTMLDivElement>(null);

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
    renderer.domElement.style.display = "block";

    container.appendChild(renderer.domElement);

    const { scene, camera } = createCoordinatePlane(width / height);
    const vectorArrow = createVectorArrow(vector);
    const coordinateLabels = createCoordinateLabels(container, camera);

    vectorArrow.position.z = 0.01;

    scene.add(vectorArrow);

    const vectorHover = createVectorHover(
      renderer.domElement,
      container,
      camera,
      vectorArrow,
      vector,
    );

    const render = () => {
      renderer.render(scene, camera);
      coordinateLabels.update();
      vectorHover.update();
    };

    const detachPlaneZoom = attachPlaneZoom(renderer.domElement, camera, render);
    const detachPlanePan = attachPlanePan(renderer.domElement, camera, render);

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
      detachPlanePan();
      detachPlaneZoom();
      vectorHover.dispose();
      coordinateLabels.dispose();

      scene.remove(vectorArrow);

      renderer.dispose();
      vectorArrow.traverse((object) => {
        if (object instanceof THREE.Line || object instanceof THREE.Mesh) {
          object.geometry.dispose();

          if (Array.isArray(object.material)) {
            object.material.forEach((material) => material.dispose());
          } else {
            object.material.dispose();
          }
        }
      });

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
  }, [vector.x, vector.y, vector]);

  return (
    <div ref={containerRef} className="relative h-full min-h-0 w-full min-w-0 overflow-hidden" />
  );
}

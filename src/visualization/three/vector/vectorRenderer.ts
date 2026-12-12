import * as THREE from "three";
import type { Vector2 } from "@engine/vector/vector2";
import { getThemeColor } from "../../../theme/colors";

const VECTOR_RENDER_DEPTH = 0.02;

export function createVectorArrow(
  vector: Vector2,
  color: THREE.ColorRepresentation = getThemeColor("vector-orange"),
): THREE.Group {
  const group = new THREE.Group();
  group.position.z = VECTOR_RENDER_DEPTH;

  const direction = new THREE.Vector3(vector.x, vector.y, 0);
  const length = direction.length();

  if (length === 0) {
    const geometry = new THREE.CircleGeometry(0.07, 24);
    const material = new THREE.MeshBasicMaterial({ color });

    group.add(new THREE.Mesh(geometry, material));

    return group;
  }

  direction.normalize();

  const arrow = new THREE.ArrowHelper(
    direction,
    new THREE.Vector3(0, 0, 0),
    length,
    color,
    Math.min(0.22, length * 0.25),
    Math.min(0.12, length * 0.14),
  );

  group.add(arrow);

  return group;
}

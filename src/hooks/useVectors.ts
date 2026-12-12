import { useCallback, useEffect, useState } from "react";
import { parseVectorEquation } from "@engine/vector/vectorParser";
import { getThemeColor, VECTOR_COLOR_TOKENS } from "../theme/colors";

export type ManagedVector = {
  id: string;
  name: string;
  latex: string;
  x: number | null;
  y: number | null;
  color: string;
  visible: boolean;
  error?: string;
};

const STORAGE_KEY = "vectorium.user-vectors";
function createDefaultVectors(): ManagedVector[] {
  return [
    {
      id: "default-u",
      name: "u",
      latex: "\\mathbf{u}=\\begin{bmatrix}3\\\\2\\end{bmatrix}",
      x: 3,
      y: 2,
      color: getThemeColor("vector-orange"),
      visible: true,
    },
    {
      id: "default-v",
      name: "v",
      latex: "\\mathbf{v}=\\begin{bmatrix}-2\\\\3\\end{bmatrix}",
      x: -2,
      y: 3,
      color: getThemeColor("vector-violet"),
      visible: true,
    },
    {
      id: "default-w",
      name: "w",
      latex: "\\mathbf{w}=\\begin{bmatrix}1\\\\-3\\end{bmatrix}",
      x: 1,
      y: -3,
      color: getThemeColor("vector-cyan"),
      visible: true,
    },
  ];
}
const RANDOM_NAMES = [
  "u",
  "v",
  "w",
  "a",
  "b",
  "c",
  "x",
  "y",
  "z",
  "\\alpha",
  "\\beta",
  "\\gamma",
  "\\theta",
  "\\lambda",
  "\\pi",
];
type StoredState = {
  vectors: ManagedVector[];
  error: string | null;
};

function isManagedVector(value: unknown): value is ManagedVector {
  if (!value || typeof value !== "object") {
    return false;
  }

  const vector = value as Record<string, unknown>;

  return (
    typeof vector.id === "string" &&
    typeof vector.name === "string" &&
    typeof vector.latex === "string" &&
    (vector.x === null || (typeof vector.x === "number" && Number.isFinite(vector.x))) &&
    (vector.y === null || (typeof vector.y === "number" && Number.isFinite(vector.y))) &&
    typeof vector.color === "string" &&
    (vector.visible === undefined || typeof vector.visible === "boolean")
  );
}

function loadStoredState(): StoredState {
  const defaultVectors = createDefaultVectors();

  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);

    if (saved === null) {
      return { vectors: defaultVectors, error: null };
    }

    const parsed: unknown = JSON.parse(saved);

    if (!Array.isArray(parsed) || !parsed.every(isManagedVector)) {
      throw new Error("Saved vector data has an invalid format.");
    }

    return {
      vectors: parsed.map((vector) => ({ ...vector, visible: vector.visible ?? true })),
      error: null,
    };
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown storage error.";

    return {
      vectors: defaultVectors,
      error: `Could not load saved vectors: ${message}`,
    };
  }
}

function randomColor(): string {
  const token = VECTOR_COLOR_TOKENS[Math.floor(Math.random() * VECTOR_COLOR_TOKENS.length)];

  return getThemeColor(token);
}

function uniqueName(vectors: readonly ManagedVector[], exceptId: string): string {
  const usedNames = new Set(
    vectors.filter((vector) => vector.id !== exceptId).map((vector) => vector.name),
  );
  const available = RANDOM_NAMES.filter((name) => !usedNames.has(name));

  if (available.length > 0) {
    return available[Math.floor(Math.random() * available.length)];
  }

  let suffix = 1;

  while (usedNames.has(`u_{${suffix}}`)) {
    suffix += 1;
  }

  return `u_{${suffix}}`;
}

function canonicalLatex(name: string, x: number, y: number): string {
  return `\\boldsymbol{${name}}=\\begin{bmatrix}${x}\\\\${y}\\end{bmatrix}`;
}

export function useVectors() {
  const [initialState] = useState(loadStoredState);
  const [vectors, setVectors] = useState(initialState.vectors);
  const storageError = initialState.error;

  useEffect(() => {
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(
          vectors.map(({ id, name, latex, x, y, color, visible }) => ({
            id,
            name,
            latex,
            x,
            y,
            color,
            visible,
          })),
        ),
      );
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unknown storage error.";

      console.error(`Could not save vectors: ${message}`, error);
    }
  }, [vectors]);

  const addVector = useCallback(() => {
    setVectors((current) => [
      ...current,
      {
        id: crypto.randomUUID(),
        name: "",
        latex: "",
        x: null,
        y: null,
        color: randomColor(),
        visible: true,
      },
    ]);
  }, []);

  const updateEquation = useCallback((id: string, latex: string) => {
    setVectors((current) =>
      current.map((vector) => {
        if (vector.id !== id) {
          return vector;
        }

        try {
          const parsed = parseVectorEquation(latex);
          const name = parsed.name ?? (vector.name || uniqueName(current, vector.id));

          return {
            ...vector,
            latex,
            name,
            x: parsed.x,
            y: parsed.y,
            error: undefined,
          };
        } catch {
          return { ...vector, latex, error: undefined };
        }
      }),
    );
  }, []);

  const commitEquation = useCallback(
    (id: string): boolean => {
      const vector = vectors.find((item) => item.id === id);

      if (!vector || !vector.latex.trim()) {
        return true;
      }

      try {
        const parsed = parseVectorEquation(vector.latex);
        const name = parsed.name ?? (vector.name || uniqueName(vectors, vector.id));

        setVectors((current) =>
          current.map((item) =>
            item.id === id
              ? {
                  ...item,
                  name,
                  latex: canonicalLatex(name, parsed.x, parsed.y),
                  x: parsed.x,
                  y: parsed.y,
                  error: undefined,
                }
              : item,
          ),
        );

        return true;
      } catch (error) {
        const message = error instanceof Error ? error.message : "Invalid vector equation.";

        setVectors((current) =>
          current.map((item) => (item.id === id ? { ...item, error: message } : item)),
        );

        return false;
      }
    },
    [vectors],
  );

  const updateColor = useCallback((id: string, color: string) => {
    setVectors((current) =>
      current.map((vector) => (vector.id === id ? { ...vector, color } : vector)),
    );
  }, []);

  const toggleVisibility = useCallback((id: string) => {
    setVectors((current) =>
      current.map((vector) =>
        vector.id === id ? { ...vector, visible: !vector.visible } : vector,
      ),
    );
  }, []);

  const removeVector = useCallback((id: string) => {
    setVectors((current) => current.filter((vector) => vector.id !== id));
  }, []);

  return {
    vectors,
    storageError,
    addVector,
    updateEquation,
    commitEquation,
    updateColor,
    toggleVisibility,
    removeVector,
  };
}

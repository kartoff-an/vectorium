import { lazy, Suspense, useEffect, useRef, useState } from "react";
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Eye,
  EyeOff,
  Plus,
  Trash2,
} from "lucide-react";
import { renderLatex } from "@visualization/three/shared/latexRenderer";
import type { ManagedVector } from "@hooks/useVectors";

const VectorEquationEditor = lazy(() => import("./VectorEquationEditor"));

type VectorPanelProps = {
  vectors: readonly ManagedVector[];
  storageError: string | null;
  onAdd: () => void;
  onUpdateEquation: (id: string, latex: string) => void;
  onCommitEquation: (id: string) => boolean;
  onUpdateColor: (id: string, color: string) => void;
  onToggleVisibility: (id: string) => void;
  onRemove: (id: string) => void;
};

function LatexPreview({ latex }: { latex: string }) {
  const elementRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const element = elementRef.current;

    if (!element) {
      return;
    }

    renderLatex(latex, element);
  }, [latex]);

  return <span ref={elementRef} className="min-w-0 overflow-hidden text-ellipsis text-paper" />;
}

export default function VectorPanel({
  vectors,
  storageError,
  onAdd,
  onUpdateEquation,
  onCommitEquation,
  onUpdateColor,
  onToggleVisibility,
  onRemove,
}: VectorPanelProps) {
  const [collapsed, setCollapsed] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const handleCommit = (id: string) => {
    if (onCommitEquation(id)) {
      setEditingId(null);
    }
  };

  return (
    <section
      className={`z-vector-panel flex h-full min-h-0 ${
        collapsed ? "w-14" : "w-vector-panel"
      } shrink-0 flex-col overflow-hidden border-r border-line bg-surface/95 shadow-panel backdrop-blur-2xl transition-[width] duration-200 max-compact:h-auto max-compact:max-h-[50vh] max-compact:w-full`}
      aria-label="Inputs"
    >
      <header
        className={`flex shrink-0 items-center px-panel-inset py-panel-header-y ${
          collapsed ? "flex-col justify-start gap-4" : "justify-between"
        } max-compact:flex-row max-compact:items-center max-compact:justify-between`}
      >
        <h2
          className={`m-0 text-base font-semibold text-paper ${
            collapsed ? "[writing-mode:vertical-rl] rotate-180" : ""
          } max-compact:[writing-mode:horizontal-tb] max-compact:rotate-0`}
        >
          Inputs
        </h2>
        <button
          type="button"
          className="inline-flex size-control shrink-0 items-center justify-center rounded-md text-muted hover:bg-surface-raised hover:text-paper focus-visible:bg-surface-raised focus-visible:text-paper"
          onClick={() => setCollapsed((value) => !value)}
          aria-label={collapsed ? "Expand vector panel" : "Collapse vector panel"}
          aria-expanded={!collapsed}
        >
          <ChevronLeft className={collapsed ? "hidden" : "max-compact:hidden"} size={18} />
          <ChevronRight className={collapsed ? "max-compact:hidden" : "hidden"} size={18} />
          <ChevronDown className={collapsed ? "hidden max-compact:block" : "hidden"} size={18} />
          <ChevronUp className={collapsed ? "hidden" : "hidden max-compact:block"} size={18} />
        </button>
      </header>

      {!collapsed && (
        <>
          {storageError && (
            <p
              className="mx-panel-content mb-panel-content mt-0 text-xs leading-relaxed text-feedback-error"
              role="status"
            >
              {storageError}
            </p>
          )}

          <ul
            className="m-0 flex min-h-0 list-none flex-col gap-1.5 overflow-auto px-panel-content pb-2"
            aria-label="Vector list"
          >
            {vectors.map((vector) => {
              const isEditing = editingId === vector.id;
              const isEmpty = vector.x === null || vector.y === null;

              return (
                <li
                  className="flex min-h-panel-row items-center gap-1 rounded-lg border border-transparent bg-panel-row hover:border-line hover:bg-panel-row-hover focus-within:border-line"
                  key={vector.id}
                >
                  {isEditing ? (
                    <div className="min-w-0 flex-1 px-2 py-1.5">
                      <Suspense
                        fallback={<p className="text-xs text-muted">Loading math editor...</p>}
                      >
                        <VectorEquationEditor
                          value={vector.latex}
                          onInput={(latex) => onUpdateEquation(vector.id, latex)}
                          onCommit={() => handleCommit(vector.id)}
                        />
                      </Suspense>
                      {vector.error && (
                        <p
                          className="mx-0.5 mb-0 mt-1.5 text-xs leading-relaxed text-feedback-error"
                          role="alert"
                        >
                          {vector.error}
                        </p>
                      )}
                    </div>
                  ) : (
                    <button
                      type="button"
                      className="flex min-h-11 min-w-0 flex-1 items-center gap-2.5 rounded-lg bg-transparent px-3 py-2 text-left text-paper hover:bg-panel-row focus-visible:outline-2 focus-visible:outline-vector-orange"
                      onClick={() => setEditingId(vector.id)}
                      aria-label={
                        isEmpty ? "Edit empty vector" : `Edit vector ${vector.name || "unnamed"}`
                      }
                    >
                      {isEmpty ? (
                        <span className="text-[13px] text-muted">Empty vector</span>
                      ) : (
                        <LatexPreview latex={vector.latex} />
                      )}
                    </button>
                  )}

                  <div className="flex shrink-0 items-center gap-0.5 pr-1">
                    <button
                      type="button"
                      className="inline-flex size-control shrink-0 items-center justify-center rounded-md text-muted hover:bg-surface-raised hover:text-paper focus-visible:bg-surface-raised focus-visible:text-paper disabled:cursor-not-allowed disabled:opacity-40"
                      onClick={() => onToggleVisibility(vector.id)}
                      disabled={isEmpty}
                      aria-label={vector.visible ? "Hide vector" : "Show vector"}
                      title={vector.visible ? "Hide vector" : "Show vector"}
                    >
                      {vector.visible ? <Eye size={16} /> : <EyeOff size={16} />}
                    </button>
                    <label className="inline-flex size-control cursor-pointer items-center justify-center rounded-md hover:bg-surface-raised">
                      <span className="sr-only">Vector color</span>
                      <input
                        aria-label={`Color for ${vector.name || "empty vector"}`}
                        className="size-color-swatch cursor-pointer appearance-none overflow-hidden rounded-full border-0 bg-transparent p-0 [&::-webkit-color-swatch-wrapper]:p-0 [&::-webkit-color-swatch]:rounded-full [&::-webkit-color-swatch]:border-0"
                        type="color"
                        value={vector.color}
                        onChange={(event) => onUpdateColor(vector.id, event.currentTarget.value)}
                      />
                    </label>
                    <button
                      type="button"
                      className="inline-flex size-control shrink-0 items-center justify-center rounded-md text-muted hover:bg-surface-raised hover:text-feedback-error focus-visible:bg-surface-raised focus-visible:text-feedback-error"
                      onClick={() => {
                        onRemove(vector.id);
                        if (editingId === vector.id) {
                          setEditingId(null);
                        }
                      }}
                      aria-label={`Delete ${vector.name || "empty vector"}`}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>

          <button
            type="button"
            className="mx-panel-content mb-panel-content inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-lg border border-line bg-surface-raised text-sm font-medium text-paper hover:border-vector-orange hover:text-vector-orange focus-visible:outline-2 focus-visible:outline-vector-orange"
            onClick={onAdd}
          >
            <Plus size={16} aria-hidden="true" />
            New
          </button>
        </>
      )}
    </section>
  );
}

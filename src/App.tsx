import VectorPanel from "@components/vectors/VectorPanel";
import VectorPlane from "@components/vectors/VectorPlane";
import { useVectors } from "@hooks/useVectors";

function App() {
  const {
    vectors,
    storageError,
    addVector,
    updateEquation,
    commitEquation,
    updateColor,
    toggleVisibility,
    removeVector,
  } = useVectors();
  const visualizationVectors = vectors.flatMap((vector) =>
    vector.x === null || vector.y === null || !vector.visible
      ? []
      : [
          {
            id: vector.id,
            label: vector.name,
            x: vector.x,
            y: vector.y,
            color: vector.color,
          },
        ],
  );

  return (
    <div className="flex h-screen min-h-0 bg-ink text-paper max-compact:min-h-screen max-compact:flex-col">
      <VectorPanel
        vectors={vectors}
        storageError={storageError}
        onAdd={addVector}
        onUpdateEquation={updateEquation}
        onCommitEquation={commitEquation}
        onUpdateColor={updateColor}
        onToggleVisibility={toggleVisibility}
        onRemove={removeVector}
      />
      <main className="flex min-h-0 min-w-0 flex-1 flex-col">
        <div className="min-h-0 flex-1 overflow-hidden">
          <div className="relative h-full min-h-0 w-full">
            <VectorPlane vectors={visualizationVectors} />
          </div>
        </div>
      </main>
    </div>
  );
}

export default App;

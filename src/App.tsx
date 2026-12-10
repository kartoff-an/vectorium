import { useState } from "react";
import { Activity, Grid2X2, Move, PanelLeftClose, PanelLeftOpen } from "lucide-react";
import VectorPlane, { type VectorPlaneVector } from "@components/visualization/VectorPlane";

const navigation = [
  { name: "Vectors", icon: Move },
  { name: "Matrices", icon: Grid2X2 },
  { name: "Transformations", icon: Activity },
];

const vectors: VectorPlaneVector[] = [
  { id: "u", label: "u", x: 3, y: 2, color: "#f0a45f" },
  { id: "v", label: "v", x: -2, y: 3, color: "#a78bfa" },
  { id: "w", label: "w", x: 1, y: -3, color: "#62c5d8" },
];

function App() {
  const [activePage, setActivePage] = useState("Overview");
  const [sidebarOpen, setSidebarOpen] = useState(true);

  return (
    <div className="min-h-screen bg-ink text-paper">
      <div className="flex min-h-screen">
        {/* Sidebar */}
        <aside
          className={`${
            sidebarOpen ? "w-64" : "w-0"
          } shrink-0 overflow-hidden border-r border-line bg-surface transition-all duration-200`}
        >
          <div className="flex h-full min-h-screen flex-col px-4 py-6">
            {/* Brand */}
            <button
              onClick={() => setActivePage("Overview")}
              className="mb-12 flex items-center gap-3 px-2 text-left"
            >
              <span className="text-xl font-semibold tracking-tight">vectorium</span>
            </button>

            {/* Navigation */}
            <nav className="space-y-1">
              {navigation.map((item) => {
                const Icon = item.icon;
                const active = activePage === item.name;

                return (
                  <button
                    key={item.name}
                    onClick={() => setActivePage(item.name)}
                    className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition ${
                      active
                        ? "bg-surface-raised text-vector-orange"
                        : "text-muted hover:bg-surface-raised hover:text-paper"
                    }`}
                  >
                    <Icon size={17} strokeWidth={1.8} />
                    {item.name}
                  </button>
                );
              })}
            </nav>
          </div>
        </aside>

        {/* Main */}
        <main className="flex min-h-screen min-w-0 flex-1 flex-col">
          {/* Header */}
          <header className="flex h-16 items-center gap-4 border-b border-line px-6">
            <button
              onClick={() => setSidebarOpen((open) => !open)}
              className="text-muted transition hover:text-paper"
              aria-label="Toggle sidebar"
            >
              {sidebarOpen ? <PanelLeftClose size={19} /> : <PanelLeftOpen size={19} />}
            </button>
          </header>

          <div className="min-h-0 flex-1 overflow-hidden">
            <VectorPlane vectors={vectors} />
          </div>
        </main>
      </div>
    </div>
  );
}

export default App;

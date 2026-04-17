import { useCallback, useEffect, useState } from "react";
import { solveRouting } from "./api";
import {
  Header,
  SolverPanel,
  InputPanel,
  StatsCards,
  NetworkGraph,
  FlowTable,
  ErrorBanner,
  MethodReference,
  SolverComparison,
  ExportButton,
  NetworkEditor,
  ConvergenceChart,
  NetworkHealth,
  RouteFinder,
} from "./components";
import type { SimulationResult, SolverId, EdgeData } from "./types";

/** Default node supply/demand — sum must equal 0. */
const DEFAULT_SUPPLY = [900, 150, 100, -300, -350, -500];

/** Default network topology. */
const DEFAULT_EDGES: EdgeData[] = [
  { start: 0, end: 1, capacity: 600, free_flow_time: 3.0 },
  { start: 0, end: 2, capacity: 500, free_flow_time: 4.0 },
  { start: 1, end: 2, capacity: 400, free_flow_time: 2.0 },
  { start: 1, end: 3, capacity: 550, free_flow_time: 3.0 },
  { start: 2, end: 3, capacity: 500, free_flow_time: 2.5 },
  { start: 2, end: 4, capacity: 450, free_flow_time: 3.5 },
  { start: 3, end: 4, capacity: 600, free_flow_time: 2.0 },
  { start: 3, end: 5, capacity: 650, free_flow_time: 3.0 },
  { start: 4, end: 5, capacity: 700, free_flow_time: 2.5 },
  { start: 1, end: 4, capacity: 350, free_flow_time: 4.0 },
];

function App() {
  const [solver, setSolver] = useState<SolverId>("projected_gauss_seidel");
  const [supply, setSupply] = useState<number[]>([...DEFAULT_SUPPLY]);
  const [edges, setEdges] = useState<EdgeData[]>([...DEFAULT_EDGES]);
  const [alpha, setAlpha] = useState(120);
  const [beta, setBeta] = useState(0.1);
  const [result, setResult] = useState<SimulationResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showEditor, setShowEditor] = useState(false);
  const [recordSteps, setRecordSteps] = useState(false);
  const [playbackStep, setPlaybackStep] = useState<number | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  const handleSupplyChange = useCallback((index: number, value: number) => {
    setSupply((prev) => {
      const next = [...prev];
      next[index] = value;
      return next;
    });
  }, []);

  const buildResult = (data: Extract<Awaited<ReturnType<typeof solveRouting>>, { success: true }>, currentSolver: SolverId): SimulationResult => ({
    solver: currentSolver,
    executionTimeMs: data.execution_time_ms,
    flows: data.flows,
    edgeCongestion: data.edge_congestion,
    edgeTravelTime: data.edge_travel_time,
    totalSystemTravelTime: data.total_system_travel_time,
    edges: data.edges,
    nodeCount: data.node_count,
    convergenceHistory: data.convergence_history,
    flowHistory: data.flow_history,
  });

  const runSimulation = useCallback(async (overrideEdges?: EdgeData[]) => {
    setLoading(true);
    setError(null);

    try {
      const edgesToUse = overrideEdges ?? edges;
      const data = await solveRouting(solver, supply, alpha, beta, supply.length, edgesToUse, recordSteps);

      if (!data.success) {
        setError(data.error);
        setResult(null);
        return;
      }

      setResult(buildResult(data, solver));
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Network error — is the API server running?";
      setError(message);
      setResult(null);
    } finally {
      setLoading(false);
    }
  }, [solver, supply, alpha, beta, edges, recordSteps]);

  /* Run once on mount */
  useEffect(() => {
    runSimulation();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  /* Playback Interval */
  useEffect(() => {
    if (isPlaying && result?.flowHistory) {
      const msPerFrame = Math.max(20, Math.min(100, 3000 / result.flowHistory.length));
      const interval = setInterval(() => {
        setPlaybackStep((prev) => {
          const current = prev ?? 0;
          if (current >= (result.flowHistory!.length - 1)) {
            setIsPlaying(false);
            return current;
          }
          return current + 1;
        });
      }, msPerFrame);
      return () => clearInterval(interval);
    }
  }, [isPlaying, result]);

  return (
    <div className="min-h-screen bg-[var(--color-bg)] bg-grid selection:bg-[var(--color-primary)]/30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-8 md:py-12">
        <Header />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* ── Left column: controls ── */}
          <aside className="lg:col-span-4 space-y-5">
            <InputPanel
              supply={supply}
              alpha={alpha}
              beta={beta}
              onSupplyChange={handleSupplyChange}
              onAlphaChange={setAlpha}
              onBetaChange={setBeta}
              onEditNetwork={() => setShowEditor(true)}
            />
            <SolverPanel
              solver={solver}
              onSolverChange={setSolver}
              onRun={() => { setPlaybackStep(null); setIsPlaying(false); runSimulation(); }}
              loading={loading}
              recordSteps={recordSteps}
              onRecordStepsChange={setRecordSteps}
            />
            <MethodReference />
          </aside>

          {/* ── Right column: results ── */}
          <main className="lg:col-span-8 space-y-5">
            {error && <ErrorBanner message={error} />}
            {result && (
              <>
                <StatsCards result={result} />
                <NetworkHealth result={result} />
                <NetworkGraph 
                  result={result} 
                  supply={supply}
                  playbackStep={playbackStep}
                  onEdgeClick={(idx) => {
                    const newEdges = [...edges];
                    newEdges[idx] = { ...newEdges[idx], capacity: newEdges[idx].capacity > 20 ? 10 : 500 };
                    setEdges(newEdges);
                    runSimulation(newEdges);
                  }}
                />

                {/* Playback Controls */}
                {result.flowHistory && (
                  <div className="card p-4 flex flex-col gap-3">
                    <div className="flex items-center justify-between">
                      <h3 className="text-sm font-semibold text-white">Solver Playback</h3>
                      <span className="text-xs text-[var(--color-text-dim)] font-mono">
                        Step {playbackStep ?? result.flowHistory.length - 1} / {result.flowHistory.length - 1}
                      </span>
                    </div>
                    <div className="flex items-center gap-4">
                      <button 
                        onClick={() => setIsPlaying(!isPlaying)}
                        className="px-4 py-1.5 bg-[var(--color-primary)] text-white text-xs font-bold rounded-lg"
                      >
                        {isPlaying ? "Pause" : "Play"}
                      </button>
                      <input 
                        type="range" 
                        min="0" 
                        max={result.flowHistory.length - 1} 
                        value={playbackStep ?? result.flowHistory.length - 1}
                        onChange={(e) => setPlaybackStep(Number(e.target.value))}
                        className="flex-1 accent-[var(--color-primary)]"
                      />
                    </div>
                  </div>
                )}

                {/* Table header with export */}
                <div className="flex items-center justify-between">
                  <div /> {/* spacer */}
                  <ExportButton result={result} />
                </div>
                <FlowTable result={result} />
                <ConvergenceChart result={result} />

                {/* New feature sections */}
                <RouteFinder supply={supply} alpha={alpha} beta={beta} edges={edges} solver={solver} />
                <SolverComparison supply={supply} alpha={alpha} beta={beta} edges={edges} />
              </>
            )}
            {!result && !error && !loading && (
              <div className="card p-12 text-center text-[var(--color-text-dim)]">
                Configure parameters, select a solver, and click{" "}
                <strong className="text-white">Run Simulation</strong> to begin.
              </div>
            )}
          </main>
        </div>
      </div>

      {showEditor && (
        <NetworkEditor
          edges={edges}
          nodeCount={supply.length}
          onSave={async (newEdges) => {
            setEdges(newEdges);
            setShowEditor(false);

            setLoading(true);
            setError(null);
            try {
              const data = await solveRouting(solver, supply, alpha, beta, supply.length, newEdges, recordSteps);
              if (!data.success) {
                setError(data.error);
                setResult(null);
                return;
              }
              setResult({
                solver,
                executionTimeMs: data.execution_time_ms,
                flows: data.flows,
                edgeCongestion: data.edge_congestion,
                edgeTravelTime: data.edge_travel_time,
                totalSystemTravelTime: data.total_system_travel_time,
                edges: data.edges,
                nodeCount: data.node_count,
                convergenceHistory: data.convergence_history,
                flowHistory: data.flow_history,
              });
              setPlaybackStep(null);
              setIsPlaying(false);
            } catch (err: unknown) {
              const message = err instanceof Error ? err.message : "Network error";
              setError(message);
              setResult(null);
            } finally {
              setLoading(false);
            }
          }}
          onClose={() => setShowEditor(false)}
        />
      )}
    </div>
  );
}

export default App;

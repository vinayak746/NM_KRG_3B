import { useState } from "react";
import { getOptimalRoutes } from "../api";
import type { RouteResponse, EdgeData, SolverId } from "../types";

export interface RouteFinderProps {
  supply: number[];
  alpha: number;
  beta: number;
  edges: EdgeData[];
  solver?: SolverId;
}

const NODE_NAMES = ["A", "B", "C", "D", "E", "F", "G", "H", "I", "J", "K", "L", "M", "N", "O", "P", "Q", "R", "S", "T", "U", "V", "W", "X", "Y", "Z"];

export function RouteFinder({ supply, alpha, beta, edges, solver = "projected_gauss_seidel" }: RouteFinderProps) {
  const [startNode, setStartNode] = useState(0);
  const [endNode, setEndNode] = useState(1);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<RouteResponse | null>(null);

  const nodeCount = supply.length;

  const handleRouteSearch = async () => {
    setLoading(true);
    try {
      const res = await getOptimalRoutes(solver, supply, startNode, endNode, 3, alpha, beta, edges);
      setResult(res);
    } catch (e: any) {
      setResult({ success: false, error: e.message || "Failed to find routes." });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-xl font-bold text-white tracking-tight">Optimal Route Finder</h3>
        <button
          onClick={handleRouteSearch}
          disabled={loading || startNode === endNode}
          className="btn-primary text-sm px-4 py-2"
        >
          {loading ? "Calculating..." : "Find Best Routes"}
        </button>
      </div>

      <div className="grid grid-cols-2 gap-4 mb-6">
        <div>
          <label className="block text-xs font-semibold text-[var(--color-text-dim)] uppercase tracking-wider mb-2">
            Start Node
          </label>
          <select
            value={startNode}
            onChange={(e) => setStartNode(Number(e.target.value))}
            className="w-full bg-[var(--color-bg)] border border-[var(--color-border)] rounded-xl px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]/50"
          >
            {Array.from({ length: nodeCount }).map((_, i) => (
              <option key={i} value={i}>
                Node {NODE_NAMES[i] ?? i}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs font-semibold text-[var(--color-text-dim)] uppercase tracking-wider mb-2">
            Destination Node
          </label>
          <select
            value={endNode}
            onChange={(e) => setEndNode(Number(e.target.value))}
            className="w-full bg-[var(--color-bg)] border border-[var(--color-border)] rounded-xl px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]/50"
          >
            {Array.from({ length: nodeCount }).map((_, i) => (
              <option key={i} value={i}>
                Node {NODE_NAMES[i] ?? i}
              </option>
            ))}
          </select>
        </div>
      </div>

      {result && result.success && result.paths && result.paths.length > 0 && (
        <div className="space-y-4 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
          {result.paths.map((path, idx) => (
            <div key={idx} className="bg-[var(--color-bg)] rounded-xl p-4 border border-[var(--color-border)] relative overflow-hidden group hover:border-[var(--color-primary)]/30 transition-colors">
              <div className="absolute top-0 left-0 w-1 h-full" style={{ backgroundColor: idx === 0 ? 'var(--color-primary)' : 'var(--color-border)' }}></div>
              <div className="flex justify-between items-center mb-2 pl-3">
                <span className="font-bold text-white">
                  {idx === 0 ? "🥇 Best Route" : idx === 1 ? "🥈 2nd Best" : idx === 2 ? "🥉 3rd Best" : `Rank ${idx + 1}`}
                </span>
                <span className="text-sm font-mono text-[var(--color-primary)]">
                  ~{path.time.toFixed(2)} min
                </span>
              </div>
              <div className="pl-3 flex flex-wrap gap-2 items-center text-sm text-[var(--color-text-dim)]">
                {path.path.map((p, pIdx) => (
                  <div key={pIdx} className="flex items-center gap-2">
                    {pIdx > 0 && <span>→</span>}
                    <span className="px-2 py-1 bg-[var(--color-card)] rounded-md border border-[var(--color-border)] font-mono text-white">
                      Node {NODE_NAMES[p.node] ?? p.node}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ))}
          {result.execution_time_ms !== undefined && (
            <p className="text-right text-[10px] text-[var(--color-text-dim)]">
              Calculated in {result.execution_time_ms.toFixed(2)} ms
            </p>
          )}
        </div>
      )}

      {result && result.success && result.paths && result.paths.length === 0 && (
         <div className="p-4 bg-[var(--color-bg)] rounded-xl border border-[var(--color-border)] text-center text-[var(--color-text-dim)]">
           No available paths between these nodes.
         </div>
      )}

      {result && !result.success && (
        <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-sm">
          {result.error}
        </div>
      )}
    </div>
  );
}

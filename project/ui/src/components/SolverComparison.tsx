import { useState } from "react";
import { BarChart3, Trophy, XCircle } from "lucide-react";
import { compareAllSolvers } from "../api";
import { SOLVERS } from "../solvers";
import type { CompareEntry, EdgeData } from "../types";

interface SolverComparisonProps {
  supply: number[];
  alpha: number;
  beta: number;
  edges: EdgeData[];
}

export function SolverComparison({ supply, alpha, beta, edges }: SolverComparisonProps) {
  const [results, setResults] = useState<CompareEntry[] | null>(null);
  const [loading, setLoading] = useState(false);

  const run = async () => {
    setLoading(true);
    try {
      const data = await compareAllSolvers(supply, alpha, beta, edges);
      setResults(data.results);
    } catch {
      setResults(null);
    }
    setLoading(false);
  };

  // Find fastest successful solver
  const fastest = results
    ?.filter((r) => r.success && r.execution_time_ms != null)
    .sort((a, b) => (a.execution_time_ms ?? 0) - (b.execution_time_ms ?? 0))[0];

  // Find max time for bar scaling
  const maxTime = results
    ?.filter((r) => r.success)
    .reduce((mx, r) => Math.max(mx, r.execution_time_ms ?? 0), 0) ?? 1;

  return (
    <div className="card p-6 animate-fade-in-up" style={{ animationDelay: "250ms" }}>
      <div className="flex items-center justify-between mb-5">
        <h2 className="text-sm font-semibold text-white flex items-center gap-2">
          <BarChart3 className="w-4 h-4 text-[var(--color-sky)]" />
          Solver Comparison
        </h2>
        <button
          onClick={run}
          disabled={loading}
          className={`text-xs font-semibold px-4 py-2 rounded-lg transition-all ${
            loading
              ? "bg-[var(--color-primary)]/20 text-[var(--color-primary)]/50 cursor-wait"
              : "bg-[var(--color-primary)]/15 text-[var(--color-primary)] hover:bg-[var(--color-primary)]/25"
          }`}
        >
          {loading ? "Running all…" : "Compare All Solvers"}
        </button>
      </div>

      {!results && !loading && (
        <p className="text-sm text-[var(--color-text-dim)] text-center py-6">
          Click "Compare All Solvers" to run all 7 methods on the same system and compare performance.
        </p>
      )}

      {results && (
        <div className="space-y-2">
          {results.map((r) => {
            const meta = SOLVERS.find((s) => s.id === r.solver);
            const isFastest = fastest?.solver === r.solver;
            const barWidth = r.success ? ((r.execution_time_ms ?? 0) / maxTime) * 100 : 0;

            return (
              <div
                key={r.solver}
                className={`rounded-xl p-3 border transition-all ${
                  isFastest
                    ? "bg-[var(--color-teal)]/5 border-[var(--color-teal)]/20"
                    : r.success
                    ? "bg-[var(--color-bg)] border-[var(--color-border)]"
                    : "bg-[var(--color-rose)]/5 border-[var(--color-rose)]/15"
                }`}
              >
                <div className="flex items-center justify-between mb-1.5">
                  <div className="flex items-center gap-2">
                    {isFastest && <Trophy className="w-3.5 h-3.5 text-[var(--color-teal)]" />}
                    {!r.success && <XCircle className="w-3.5 h-3.5 text-[var(--color-rose)]" />}
                    <span className={`text-xs font-semibold ${isFastest ? "text-[var(--color-teal)]" : "text-white"}`}>
                      {meta?.name ?? r.solver}
                    </span>
                    <span className={`text-[9px] uppercase tracking-wider font-bold px-1.5 py-0.5 rounded-md ${
                      meta?.category === "Direct"
                        ? "bg-[var(--color-teal)]/10 text-[var(--color-teal)]"
                        : "bg-[var(--color-amber)]/10 text-[var(--color-amber)]"
                    }`}>
                      {meta?.category}
                    </span>
                  </div>
                  <span className="font-mono text-xs text-[var(--color-text-muted)]">
                    {r.success
                      ? `${r.execution_time_ms?.toFixed(3)} ms`
                      : "Failed"}
                  </span>
                </div>

                {r.success && (
                  <div className="flex items-center gap-3">
                    <div className="flex-1 bg-[var(--color-border)]/30 rounded-full h-2 overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-700 ${
                          isFastest ? "bg-[var(--color-teal)]" : "bg-[var(--color-primary)]/60"
                        }`}
                        style={{ width: `${barWidth}%` }}
                      />
                    </div>
                    <span className="text-[10px] font-mono text-[var(--color-text-dim)] w-20 text-right">
                      TST: {r.total_system_travel_time?.toFixed(0)}
                    </span>
                  </div>
                )}

                {!r.success && (
                  <p className="text-[11px] text-[var(--color-rose)]/70 mt-0.5">{r.error}</p>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

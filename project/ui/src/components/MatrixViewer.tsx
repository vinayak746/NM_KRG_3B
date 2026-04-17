import { useState } from "react";
import { Grid3X3, Eye, EyeOff } from "lucide-react";
import { getMatrix } from "../api";
import type { MatrixResponse, EdgeData } from "../types";

interface MatrixViewerProps {
  supply: number[];
  alpha: number;
  beta: number;
  edges: EdgeData[];
}

export function MatrixViewer({ supply, alpha, beta, edges }: MatrixViewerProps) {
  const [data, setData] = useState<MatrixResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [showIncidence, setShowIncidence] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const d = await getMatrix(supply, alpha, beta, edges);
      setData(d);
    } catch {
      setData(null);
    }
    setLoading(false);
  };

  const fmt = (v: number) => {
    if (Math.abs(v) < 1e-10) return "0";
    if (Math.abs(v) > 999) return v.toFixed(1);
    return v.toFixed(4);
  };

  return (
    <div className="card p-6 animate-fade-in-up" style={{ animationDelay: "300ms" }}>
      <div className="flex items-center justify-between mb-5">
        <h2 className="text-sm font-semibold text-white flex items-center gap-2">
          <Grid3X3 className="w-4 h-4 text-[var(--color-amber)]" />
          Matrix Viewer
        </h2>
        <button
          onClick={load}
          disabled={loading}
          className={`text-xs font-semibold px-4 py-2 rounded-lg transition-all ${
            loading
              ? "bg-[var(--color-primary)]/20 text-[var(--color-primary)]/50 cursor-wait"
              : "bg-[var(--color-primary)]/15 text-[var(--color-primary)] hover:bg-[var(--color-primary)]/25"
          }`}
        >
          {loading ? "Loading…" : data ? "Refresh" : "Show Matrices"}
        </button>
      </div>

      {!data && !loading && (
        <p className="text-sm text-[var(--color-text-dim)] text-center py-6">
          Click "Show Matrices" to inspect the coefficient matrix <strong className="text-[var(--color-text-muted)]">A</strong> and RHS vector <strong className="text-[var(--color-text-muted)]">b</strong> being solved.
        </p>
      )}

      {data && (
        <div className="space-y-5">
          {/* Toggle */}
          <div className="flex gap-2">
            <button
              onClick={() => setShowIncidence(false)}
              className={`flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-lg transition-all ${
                !showIncidence
                  ? "bg-[var(--color-primary)]/15 text-[var(--color-primary)] ring-1 ring-[var(--color-primary)]/30"
                  : "text-[var(--color-text-dim)] hover:text-white"
              }`}
            >
              <Eye className="w-3 h-3" /> Coefficient Matrix A
            </button>
            <button
              onClick={() => setShowIncidence(true)}
              className={`flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-lg transition-all ${
                showIncidence
                  ? "bg-[var(--color-primary)]/15 text-[var(--color-primary)] ring-1 ring-[var(--color-primary)]/30"
                  : "text-[var(--color-text-dim)] hover:text-white"
              }`}
            >
              <EyeOff className="w-3 h-3" /> Incidence Matrix B
            </button>
          </div>

          {/* Matrix display */}
          <div className="overflow-x-auto">
            <div className="inline-block">
              <p className="text-[10px] uppercase tracking-widest text-[var(--color-text-dim)] mb-2 font-bold">
                {showIncidence ? `Incidence Matrix B (${data.incidence_matrix.length}×${data.size})` : `A = BᵀB + αW + βI (${data.size}×${data.size})`}
              </p>
              <table className="border-collapse">
                <tbody>
                  {(showIncidence ? data.incidence_matrix : data.matrix_a).map((row, i) => (
                    <tr key={i}>
                      {row.map((val, j) => {
                        const isZero = Math.abs(val) < 1e-10;
                        const isDiag = !showIncidence && i === j;
                        return (
                          <td
                            key={j}
                            className={`px-2 py-1 text-right font-mono text-[11px] border border-[var(--color-border)]/30 min-w-[60px] ${
                              isDiag
                                ? "bg-[var(--color-primary)]/8 text-[var(--color-primary)] font-bold"
                                : isZero
                                ? "text-[var(--color-text-dim)]/30"
                                : val < 0
                                ? "text-[var(--color-rose)]/70"
                                : "text-[var(--color-text-muted)]"
                            }`}
                          >
                            {fmt(val)}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* RHS vector */}
          <div>
            <p className="text-[10px] uppercase tracking-widest text-[var(--color-text-dim)] mb-2 font-bold">
              RHS Vector b = Bᵀs
            </p>
            <div className="flex flex-wrap gap-2">
              {data.vector_b.map((val, i) => (
                <div
                  key={i}
                  className="bg-[var(--color-bg)] border border-[var(--color-border)] rounded-lg px-3 py-1.5 font-mono text-xs"
                >
                  <span className="text-[var(--color-text-dim)] mr-1.5">b{i}=</span>
                  <span className={val >= 0 ? "text-[var(--color-teal)]" : "text-[var(--color-rose)]"}>
                    {val.toFixed(2)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

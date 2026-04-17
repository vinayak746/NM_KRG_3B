import { Zap } from "lucide-react";
import { SOLVERS } from "../solvers";
import type { SolverId } from "../types";

interface SolverPanelProps {
  solver: SolverId;
  onSolverChange: (id: SolverId) => void;
  onRun: () => void;
  loading: boolean;
  recordSteps?: boolean;
  onRecordStepsChange?: (val: boolean) => void;
}

export function SolverPanel({ solver, onSolverChange, onRun, loading, recordSteps, onRecordStepsChange }: SolverPanelProps) {
  const activeSolver = SOLVERS.find((s) => s.id === solver)!;

  return (
    <div className="card p-5 animate-fade-in-up" style={{ animationDelay: "100ms" }}>
      <h2 className="text-sm font-semibold text-white mb-4">Choose Solver</h2>

      {/* Solver grid */}
      <div className="grid grid-cols-2 gap-1.5 mb-4">
        {SOLVERS.map((s) => (
          <button
            key={s.id}
            onClick={() => onSolverChange(s.id)}
            className={`text-left px-3 py-2 rounded-lg text-xs transition-all duration-150 ${
              solver === s.id
                ? "bg-[var(--color-primary)]/15 text-[var(--color-primary)] font-semibold ring-1 ring-[var(--color-primary)]/30"
                : "text-[var(--color-text-muted)] hover:bg-[var(--color-card-hover)] hover:text-white"
            }`}
          >
            {s.name}
            <span className={`block text-[9px] mt-0.5 uppercase tracking-wider font-semibold ${
              s.category === "Direct" ? "text-[var(--color-teal)]/60" : "text-[var(--color-amber)]/60"
            }`}>
              {s.category}
            </span>
          </button>
        ))}
      </div>

      {/* Active formula */}
      <div className="bg-[var(--color-bg)] rounded-xl p-4 mb-4 border border-[var(--color-border)]">
        <p className="text-[10px] uppercase tracking-wider text-[var(--color-text-dim)] mb-1.5 font-semibold">
          Formula
        </p>
        <p className="font-mono text-xs text-[var(--color-primary)] leading-relaxed">
          {activeSolver.formula}
        </p>
        <p className="text-xs text-[var(--color-text-muted)] mt-2 leading-relaxed">
          {activeSolver.description}
        </p>
      </div>

      {/* Run block */}
      <div className="space-y-3">
        {onRecordStepsChange && activeSolver.category === "Iterative" && (
          <label className="flex flex-row items-center gap-2 cursor-pointer mb-2 opacity-80 hover:opacity-100 transition-opacity">
            <input 
              type="checkbox" 
              checked={recordSteps} 
              onChange={(e) => onRecordStepsChange(e.target.checked)}
              className="accent-[var(--color-primary)] w-3 h-3"
            />
            <span className="text-[10px] uppercase font-bold tracking-widest text-[#8b8ba8]">Record Animation History</span>
          </label>
        )}
        <button
          onClick={onRun}
          disabled={loading}
          className={`w-full flex items-center justify-center gap-2 px-5 py-3 rounded-xl font-semibold text-sm transition-all duration-200 ${
            loading
              ? "bg-[var(--color-primary)]/20 text-[var(--color-primary)]/50 cursor-wait"
              : "bg-[var(--color-primary)] text-white hover:brightness-110 active:scale-[0.98] shadow-[0_0_15px_rgba(139,124,246,0.3)]"
          }`}
        >
          <Zap className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
          {loading ? "Computing…" : "Run Simulation"}
        </button>
      </div>
    </div>
  );
}

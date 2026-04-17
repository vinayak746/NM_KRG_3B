import type { SimulationResult } from "../types";

export function ConvergenceChart({ result }: { result: SimulationResult }) {
  const { convergenceHistory, solver } = result;

  // Direct solvers don't iterate
  if (!convergenceHistory || convergenceHistory.length === 0 || convergenceHistory.length === 1) {
    return (
      <div className="card p-6 flex items-center justify-center text-[var(--color-text-dim)] h-48 animate-fade-in-up">
        <p>Direct solver "{solver}" finds the exact solution without iterating.</p>
      </div>
    );
  }

  // To draw an SVG line chart, we scale the data points
  const points = convergenceHistory;
  const padding = 20;
  const w = 600;
  const h = 160;

  // Log scale for Y axis makes convergence curves look much better
  // max err is often very large, min err is tol (1e-9)
  const safeLog = (v: number) => Math.log10(v < 1e-12 ? 1e-12 : v);
  const minLog = -9; // Assuming tol=1e-9
  const maxLog = safeLog(Math.max(...points, 1));
  
  const rangeY = maxLog - minLog;
  const scaleY = (v: number) => {
    const logV = safeLog(v);
    const normalized = (logV - minLog) / (rangeY || 1);
    // invert Y since SVG 0 is top
    return padding + (1 - normalized) * (h - 2 * padding);
  };

  const scaleX = (idx: number) => {
    return padding + (idx / (points.length - 1)) * (w - 2 * padding);
  };

  const pathD = points
    .map((val, idx) => `${idx === 0 ? "M" : "L"} ${scaleX(idx)} ${scaleY(val)}`)
    .join(" ");

  return (
    <div className="card p-6 animate-fade-in-up">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h2 className="text-sm font-semibold text-white">Convergence History</h2>
          <p className="text-xs text-[var(--color-text-muted)]">
            Error residual plotted against iteration count (Log scale).
          </p>
        </div>
        <div className="text-right">
          <span className="text-xl font-mono text-[var(--color-primary)]">
            {points.length}
          </span>
          <span className="text-[10px] text-[var(--color-text-dim)] uppercase ml-1">iters</span>
        </div>
      </div>

      <div className="relative w-full overflow-hidden" style={{ height: h }}>
        <svg viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" className="w-full h-full overflow-visible">
          {/* Grid lines */}
          <line x1={padding} y1={h - padding} x2={w - padding} y2={h - padding} stroke="var(--color-border-light)" strokeWidth={1} strokeDasharray="4 4" />
          <line x1={padding} y1={padding} x2={padding} y2={h - padding} stroke="var(--color-border-light)" strokeWidth={1} />
          
          <path
            d={pathD}
            fill="none"
            stroke="var(--color-primary)"
            strokeWidth={3}
            strokeLinecap="round"
            strokeLinejoin="round"
            className="animate-fade-in"
          />
          
          {/* Latest point dot */}
          <circle 
            cx={scaleX(points.length - 1)} 
            cy={scaleY(points[points.length - 1])} 
            r={5} 
            fill="var(--color-bg)" 
            stroke="var(--color-primary)" 
            strokeWidth={3} 
          />
        </svg>

        {/* Labels overlay */}
        <div className="absolute top-2 left-6 text-[10px] text-[var(--color-text-dim)] font-mono">10^{Math.round(maxLog)}</div>
        <div className="absolute bottom-6 left-6 text-[10px] text-[var(--color-text-dim)] font-mono">10^{minLog}</div>
      </div>
    </div>
  );
}

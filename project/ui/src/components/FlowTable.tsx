import type { SimulationResult } from "../types";

interface FlowTableProps {
  result: SimulationResult;
}

const NODE_NAMES = ["A", "B", "C", "D", "E", "F"];

function congestionStyle(ratio: number) {
  if (ratio > 0.85) return { bar: "bg-[var(--color-rose)]", text: "text-[var(--color-rose)]", badge: "Congested" };
  if (ratio > 0.6) return { bar: "bg-[var(--color-amber)]", text: "text-[var(--color-amber)]", badge: "Moderate" };
  return { bar: "bg-[var(--color-emerald)]", text: "text-[var(--color-emerald)]", badge: "Clear" };
}

export function FlowTable({ result }: FlowTableProps) {
  const { edges, flows, edgeCongestion, edgeTravelTime } = result;

  return (
    <div className="card overflow-hidden animate-fade-in-up" style={{ animationDelay: "200ms" }}>
      <div className="px-6 py-4 border-b border-[var(--color-border)] flex items-center justify-between">
        <h2 className="text-sm font-semibold text-white">Road-by-Road Results</h2>
        <span className="text-xs text-[var(--color-text-dim)]">{edges.length} roads</span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead>
            <tr className="text-xs text-[var(--color-text-dim)] border-b border-[var(--color-border)]">
              <th className="px-6 py-3 font-medium">Road</th>
              <th className="px-6 py-3 font-medium text-right">Flow</th>
              <th className="px-6 py-3 font-medium text-right">Capacity</th>
              <th className="px-6 py-3 font-medium">Usage</th>
              <th className="px-6 py-3 font-medium text-right">Travel Time</th>
              <th className="px-6 py-3 font-medium text-center">Status</th>
            </tr>
          </thead>
          <tbody>
            {edges.map((edge, idx) => {
              const ratio = edgeCongestion[idx];
              const { bar, text, badge } = congestionStyle(ratio);
              const fromName = NODE_NAMES[edge.start] ?? edge.start;
              const toName = NODE_NAMES[edge.end] ?? edge.end;

              return (
                <tr key={idx} className="border-b border-[var(--color-border)]/50 hover:bg-[var(--color-card-hover)] transition-colors">
                  <td className="px-6 py-3.5 font-medium text-sm text-white">
                    {fromName} → {toName}
                  </td>
                  <td className="px-6 py-3.5 text-right font-mono text-sm">
                    {flows[idx].toFixed(1)}
                  </td>
                  <td className="px-6 py-3.5 text-right font-mono text-sm text-[var(--color-text-muted)]">
                    {edge.capacity}
                  </td>
                  <td className="px-6 py-3.5">
                    <div className="flex items-center gap-3">
                      <div className="w-20 bg-[var(--color-border)]/50 rounded-full h-2 overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-500 ${bar}`}
                          style={{ width: `${Math.min(100, ratio * 100)}%` }}
                        />
                      </div>
                      <span className={`font-mono text-xs font-semibold ${text}`}>
                        {(ratio * 100).toFixed(0)}%
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-3.5 text-right font-mono text-sm text-[var(--color-text-muted)]">
                    {edgeTravelTime[idx].toFixed(2)} min
                  </td>
                  <td className="px-6 py-3.5 text-center">
                    <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded-md ${text} ${bar}/10`}>
                      {badge}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

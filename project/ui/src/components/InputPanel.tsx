import { Settings2 } from "lucide-react";

interface InputPanelProps {
  supply: number[];
  alpha: number;
  beta: number;
  onSupplyChange: (index: number, value: number) => void;
  onAlphaChange: (value: number) => void;
  onBetaChange: (value: number) => void;
  onEditNetwork: () => void;
}

const NODE_LABELS = ["A", "B", "C", "D", "E", "F"];

export function InputPanel({
  supply,
  alpha,
  beta,
  onSupplyChange,
  onAlphaChange,
  onBetaChange,
  onEditNetwork,
}: InputPanelProps) {
  const supplySum = supply.reduce((a, b) => a + b, 0);
  const balanced = Math.abs(supplySum) < 0.01;

  const loadScenario = (name: string) => {
    if (name === "default") {
      [900, 150, 100, -300, -350, -500].forEach((v, i) => onSupplyChange(i, v));
      onAlphaChange(120);
      onBetaChange(0.1);
    } else if (name === "rush_hour") {
      // Suburbs (E, F) entering, Downtown (A, B) exiting
      [ -1500, -1200, 100, 100, 1000, 1500].forEach((v, i) => onSupplyChange(i, v));
      onAlphaChange(180);
      onBetaChange(0.5);
    } else if (name === "stadium_event") {
      // Everyone leaving Node C (index 2)
      [ -400, -400, 2000, -400, -400, -400].forEach((v, i) => onSupplyChange(i, v));
      onAlphaChange(200);
      onBetaChange(0.01);
    } else if (name === "gridlock") {
      // Massive symmetric overload
      [ 3000, 1000, 0, 0, -1000, -3000].forEach((v, i) => onSupplyChange(i, v));
      onAlphaChange(300);
      onBetaChange(1.0);
    }
  };

  return (
    <div className="card p-5 animate-fade-in-up" style={{ animationDelay: "50ms" }}>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-sm font-semibold text-white flex items-center gap-2">
          <Settings2 className="w-4 h-4 text-[var(--color-text-dim)]" />
          Network Parameters
        </h2>
        <select 
          onChange={(e) => loadScenario(e.target.value)}
          defaultValue="custom"
          className="bg-[var(--color-bg)] border border-[var(--color-border)] rounded-md px-2 py-1 text-[10px] uppercase font-bold text-white outline-none"
        >
          <option value="custom" disabled>⚡ Load Scenario</option>
          <option value="default">Default Balanced</option>
          <option value="rush_hour">Morning Rush Hour</option>
          <option value="stadium_event">Stadium Event</option>
          <option value="gridlock">Total Gridlock</option>
        </select>
      </div>

      {/* Supply / Demand */}
      <p className="text-xs text-[var(--color-text-muted)] mb-2">
        Node supply (+) / demand (−) in vehicles/hr
      </p>
      <div className="grid grid-cols-3 gap-2 mb-3">
        {supply.map((val, i) => (
          <div key={i} className="relative">
            <span className="absolute top-2 left-2.5 text-[10px] text-[var(--color-text-dim)] font-bold">
              {NODE_LABELS[i] ?? i}
            </span>
            <input
              type="number"
              value={val}
              onChange={(e) => onSupplyChange(i, parseFloat(e.target.value) || 0)}
              className="w-full bg-[var(--color-bg)] border border-[var(--color-border)] rounded-lg pl-8 pr-2 pt-5 pb-2 text-sm font-mono text-white transition-all"
            />
          </div>
        ))}
      </div>

      {/* Balance */}
      <div className={`text-xs font-medium mb-4 flex items-center gap-1.5 ${
        balanced ? "text-[var(--color-emerald)]" : "text-[var(--color-rose)]"
      }`}>
        <span className={`w-1.5 h-1.5 rounded-full ${
          balanced ? "bg-[var(--color-emerald)]" : "bg-[var(--color-rose)] animate-pulse"
        }`} />
        {balanced ? "Balanced (Σ = 0) ✓" : `Unbalanced (Σ = ${supplySum}) — sum must be 0`}
      </div>

      {/* α & β */}
      <div className="grid grid-cols-2 gap-3 mb-4">
        <div>
          <label className="text-xs text-[var(--color-text-muted)] block mb-1.5">
            α — capacity weight
          </label>
          <input
            type="number"
            value={alpha}
            step={10}
            onChange={(e) => onAlphaChange(parseFloat(e.target.value) || 0)}
            className="w-full bg-[var(--color-bg)] border border-[var(--color-border)] rounded-lg px-3 py-2 text-sm font-mono text-white transition-all"
          />
        </div>
        <div>
          <label className="text-xs text-[var(--color-text-muted)] block mb-1.5">
            β — regularization
          </label>
          <input
            type="number"
            value={beta}
            step={0.01}
            onChange={(e) => onBetaChange(parseFloat(e.target.value) || 0)}
            className="w-full bg-[var(--color-bg)] border border-[var(--color-border)] rounded-lg px-3 py-2 text-sm font-mono text-white transition-all"
          />
        </div>
      </div>

      <button
        onClick={onEditNetwork}
        className="w-full py-2.5 bg-[var(--color-bg)] border border-[var(--color-border)] text-sm font-medium text-[var(--color-text-muted)] hover:text-white rounded-lg hover:border-[var(--color-border-light)] transition-all"
      >
        Edit Road Connections & Capacities
      </button>
    </div>
  );
}

import { SOLVERS } from "../solvers";

export function MethodReference() {
  return (
    <div className="card p-5 animate-fade-in-up" style={{ animationDelay: "300ms" }}>
      <h2 className="text-sm font-semibold text-white mb-4">
        All Numerical Methods
      </h2>
      <div className="space-y-2.5">
        {SOLVERS.map((s) => (
          <div key={s.id} className="bg-[var(--color-bg)] rounded-xl p-3 border border-[var(--color-border)]">
            <div className="flex items-center gap-2 mb-1">
              <span className="text-xs font-semibold text-white">{s.name}</span>
              <span className={`text-[9px] uppercase tracking-wider font-bold px-1.5 py-0.5 rounded-md ${
                s.category === "Direct"
                  ? "bg-[var(--color-teal)]/10 text-[var(--color-teal)]"
                  : "bg-[var(--color-amber)]/10 text-[var(--color-amber)]"
              }`}>
                {s.category}
              </span>
            </div>
            <p className="font-mono text-[11px] text-[var(--color-primary)]/80 mb-1">{s.formula}</p>
            <p className="text-[11px] text-[var(--color-text-muted)] leading-relaxed">{s.description}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

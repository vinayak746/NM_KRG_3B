import { Clock, TrendingUp, Cpu, Gauge } from "lucide-react";
import type { SimulationResult } from "../types";
import { SOLVERS } from "../solvers";

interface StatsCardsProps {
  result: SimulationResult;
}

interface StatCardProps {
  icon: React.ReactNode;
  label: string;
  value: string;
  unit: string;
  gradient: string;
  iconBg: string;
  delay: string;
}

function StatCard({ icon, label, value, unit, gradient, iconBg, delay }: StatCardProps) {
  return (
    <div className="card-glow p-5 animate-fade-in-up overflow-hidden relative group" style={{ animationDelay: delay }}>
      {/* Subtle gradient overlay on hover */}
      <div className={`absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 ${gradient}`} />
      
      <div className="relative z-10">
        <div className="flex items-center gap-2 mb-3">
          <div className={`w-8 h-8 rounded-xl flex items-center justify-center ${iconBg}`}>
            {icon}
          </div>
          <p className="text-xs font-medium text-[var(--color-text-muted)]">{label}</p>
        </div>
        <p className="text-2xl font-bold font-mono text-white tracking-tight">
          {value}
          <span className="text-xs font-sans text-[var(--color-text-dim)] ml-1.5 font-normal">{unit}</span>
        </p>
      </div>
    </div>
  );
}

export function StatsCards({ result }: StatsCardsProps) {
  const solverMeta = SOLVERS.find((s) => s.id === result.solver);
  const iters = result.convergenceHistory?.length ?? 0;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 stagger">
      <StatCard
        icon={<Clock className="w-4 h-4 text-[var(--color-sky)]" />}
        label="Solve Time"
        value={result.executionTimeMs.toFixed(2)}
        unit="ms"
        iconBg="bg-[var(--color-sky)]/10"
        gradient="bg-gradient-to-br from-[var(--color-sky)]/5 to-transparent"
        delay="0ms"
      />
      <StatCard
        icon={<TrendingUp className="w-4 h-4 text-[var(--color-teal)]" />}
        label="System Travel Time"
        value={result.totalSystemTravelTime.toFixed(0)}
        unit="veh·min"
        iconBg="bg-[var(--color-teal)]/10"
        gradient="bg-gradient-to-br from-[var(--color-teal)]/5 to-transparent"
        delay="80ms"
      />
      <StatCard
        icon={<Cpu className="w-4 h-4 text-[var(--color-primary)]" />}
        label="Solver"
        value={solverMeta?.name ?? result.solver}
        unit={solverMeta?.category ?? ""}
        iconBg="bg-[var(--color-primary)]/10"
        gradient="bg-gradient-to-br from-[var(--color-primary)]/5 to-transparent"
        delay="160ms"
      />
      <StatCard
        icon={<Gauge className="w-4 h-4 text-[var(--color-amber)]" />}
        label="Iterations"
        value={iters > 0 ? String(iters) : "—"}
        unit={iters > 0 ? "steps" : "direct"}
        iconBg="bg-[var(--color-amber)]/10"
        gradient="bg-gradient-to-br from-[var(--color-amber)]/5 to-transparent"
        delay="240ms"
      />
    </div>
  );
}

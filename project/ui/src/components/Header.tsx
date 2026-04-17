import { Activity, GitBranch } from "lucide-react";

export function Header() {
  return (
    <header className="mb-10 animate-fade-in-up">
      {/* Gradient accent line */}
      <div className="h-px w-full bg-gradient-to-r from-transparent via-[var(--color-primary)]/40 to-transparent mb-8" />
      
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          {/* Icon with glow */}
          <div className="relative">
            <div className="absolute inset-0 rounded-2xl bg-[var(--color-primary)]/30 blur-xl" />
            <div className="relative w-12 h-12 rounded-2xl bg-gradient-to-br from-[var(--color-primary)] to-[#6c5ce7] flex items-center justify-center shadow-lg shadow-[var(--color-primary)]/20">
              <Activity className="w-6 h-6 text-white" />
            </div>
          </div>
          <div>
            <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-white">
              Smart City Traffic Routing
            </h1>
            <p className="text-[var(--color-text-muted)] text-sm mt-0.5 flex items-center gap-2">
              Linear system optimization with 7 numerical solvers
              <span className="badge bg-[var(--color-emerald)]/10 text-[var(--color-emerald)] border border-[var(--color-emerald)]/20">
                <span className="w-1.5 h-1.5 rounded-full bg-[var(--color-emerald)] animate-pulse" />
                Live
              </span>
            </p>
          </div>
        </div>
        
        {/* Decorative right side */}
        <div className="hidden md:flex items-center gap-3">
          <div className="text-right mr-2">
            <p className="text-xs text-[var(--color-text-dim)]">Numerical Methods</p>
            <p className="text-xs font-mono text-[var(--color-primary)]">Ax = b</p>
          </div>
          <div className="w-px h-8 bg-[var(--color-border)]" />
          <div className="w-9 h-9 rounded-xl bg-[var(--color-card-solid)] border border-[var(--color-border)] flex items-center justify-center text-[var(--color-text-dim)] hover:text-white hover:border-[var(--color-border-light)] transition-all cursor-pointer">
            <GitBranch className="w-4 h-4" />
          </div>
        </div>
      </div>
      
      {/* Bottom accent */}
      <div className="h-px w-full bg-gradient-to-r from-transparent via-[var(--color-border-light)] to-transparent mt-8" />
    </header>
  );
}

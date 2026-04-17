import { AlertCircle } from "lucide-react";

interface ErrorBannerProps {
  message: string;
}

export function ErrorBanner({ message }: ErrorBannerProps) {
  return (
    <div className="card p-4 border-[var(--color-rose)]/20! flex items-start gap-3 animate-fade-in">
      <AlertCircle className="w-5 h-5 text-[var(--color-rose)] mt-0.5 shrink-0" />
      <div>
        <p className="text-sm font-semibold text-[var(--color-rose)]">Simulation Failed</p>
        <p className="text-sm text-[var(--color-text-muted)] mt-0.5">{message}</p>
      </div>
    </div>
  );
}

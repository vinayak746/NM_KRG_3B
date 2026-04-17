import { Download } from "lucide-react";
import type { SimulationResult } from "../types";

interface ExportButtonProps {
  result: SimulationResult;
}

const NODE_NAMES = ["A", "B", "C", "D", "E", "F"];

export function ExportButton({ result }: ExportButtonProps) {
  const exportCSV = () => {
    const headers = ["Road", "Flow", "Capacity", "Congestion%", "TravelTime", "Status"];
    const rows = result.edges.map((edge, idx) => {
      const ratio = result.edgeCongestion[idx];
      const status = ratio > 0.85 ? "Congested" : ratio > 0.6 ? "Moderate" : "Clear";
      const from = NODE_NAMES[edge.start] ?? edge.start;
      const to = NODE_NAMES[edge.end] ?? edge.end;
      return [
        `${from}->${to}`,
        result.flows[idx].toFixed(2),
        edge.capacity,
        (ratio * 100).toFixed(1),
        result.edgeTravelTime[idx].toFixed(3),
        status,
      ].join(",");
    });

    const csv = [headers.join(","), ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `traffic_routing_${result.solver}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <button
      onClick={exportCSV}
      className="flex items-center gap-1.5 text-xs font-medium text-[var(--color-text-muted)] hover:text-white px-3 py-1.5 rounded-lg hover:bg-[var(--color-card-hover)] transition-all"
    >
      <Download className="w-3.5 h-3.5" />
      Export CSV
    </button>
  );
}

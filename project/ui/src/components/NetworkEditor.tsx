import { useState } from "react";
import { Plus, Trash2, X, AlertOctagon } from "lucide-react";
import type { EdgeData } from "../types";

interface NetworkEditorProps {
  edges: EdgeData[];
  onSave: (edges: EdgeData[]) => void;
  onClose: () => void;
  nodeCount: number;
}

const NODE_NAMES = ["A", "B", "C", "D", "E", "F"];
function nodeName(i: number) { return NODE_NAMES[i] ?? `N${i}`; }

export function NetworkEditor({ edges: initialEdges, onSave, onClose, nodeCount }: NetworkEditorProps) {
  const [edges, setEdges] = useState<EdgeData[]>([...initialEdges]);

  const addEdge = () => {
    setEdges([...edges, { start: 0, end: 1, capacity: 500, free_flow_time: 3.0 }]);
  };

  const removeEdge = (idx: number) => {
    setEdges(edges.filter((_, i) => i !== idx));
  };

  const updateEdge = (idx: number, field: keyof EdgeData, val: number) => {
    const next = [...edges];
    next[idx] = { ...next[idx], [field]: val };
    setEdges(next);
  };

  const handleSave = () => {
    if (edges.length === 0) return;
    onSave(edges);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
      <div className="card w-full max-w-2xl bg-[var(--color-bg)] flex flex-col max-h-[85vh] animate-fade-in-up">
        
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[var(--color-border)]">
          <div>
            <h2 className="text-lg font-bold text-white">Edit Road Network</h2>
            <p className="text-xs text-[var(--color-text-muted)]">Customize connections and road capacities</p>
          </div>
          <button onClick={onClose} className="p-2 text-[var(--color-text-dim)] hover:text-white transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-3">
          {edges.length === 0 && (
            <div className="text-center py-8 text-[var(--color-text-dim)]">
              <AlertOctagon className="w-8 h-8 mx-auto mb-3 opacity-50" />
              <p>No roads defined. Add a road to connect the nodes.</p>
            </div>
          )}

          {edges.map((e, idx) => (
            <div key={idx} className="flex flex-wrap md:flex-nowrap items-center gap-3 bg-[var(--color-card)] p-3 rounded-xl border border-[var(--color-border)]/50">
              {/* Start Node */}
              <div className="flex-1 min-w-[100px]">
                <label className="block text-[9px] uppercase tracking-wider font-bold text-[var(--color-text-dim)] mb-1">From Node</label>
                <select
                  value={e.start}
                  onChange={(evt) => updateEdge(idx, "start", parseInt(evt.target.value))}
                  className="w-full bg-[var(--color-bg)] border border-[var(--color-border)] rounded-md px-2 py-1.5 text-sm text-white focus:border-[var(--color-primary)] outline-none"
                >
                  {Array.from({ length: nodeCount }).map((_, i) => (
                    <option key={i} value={i}>{nodeName(i)}</option>
                  ))}
                </select>
              </div>

              {/* End Node */}
              <div className="flex-1 min-w-[100px]">
                <label className="block text-[9px] uppercase tracking-wider font-bold text-[var(--color-text-dim)] mb-1">To Node</label>
                <select
                  value={e.end}
                  onChange={(evt) => updateEdge(idx, "end", parseInt(evt.target.value))}
                  className="w-full bg-[var(--color-bg)] border border-[var(--color-border)] rounded-md px-2 py-1.5 text-sm text-white focus:border-[var(--color-primary)] outline-none"
                >
                  {Array.from({ length: nodeCount }).map((_, i) => (
                    <option key={i} value={i}>{nodeName(i)}</option>
                  ))}
                </select>
              </div>

              {/* Capacity */}
              <div className="flex-1 min-w-[100px]">
                <label className="block text-[9px] uppercase tracking-wider font-bold text-[var(--color-text-dim)] mb-1">Capacity</label>
                <input
                  type="number"
                  min="1"
                  value={e.capacity}
                  onChange={(evt) => updateEdge(idx, "capacity", parseFloat(evt.target.value) || 1)}
                  className="w-full bg-[var(--color-bg)] border border-[var(--color-border)] rounded-md px-2 py-1.5 text-sm font-mono text-[var(--color-amber)] focus:border-[var(--color-primary)] outline-none"
                />
              </div>

              {/* Delete */}
              <div className="flex items-end self-stretch md:self-auto pt-4 md:pt-0">
                <button
                  onClick={() => removeEdge(idx)}
                  className="p-1.5 text-[var(--color-text-dim)] hover:text-[var(--color-rose)] hover:bg-[var(--color-rose)]/10 rounded-md transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}

          <button
            onClick={addEdge}
            className="w-full py-3 border-2 border-dashed border-[var(--color-border)] hover:border-[var(--color-primary)]/50 hover:bg-[var(--color-primary)]/5 text-[var(--color-text-muted)] hover:text-[var(--color-primary)] rounded-xl flex items-center justify-center gap-2 text-sm font-semibold transition-all mt-4"
          >
            <Plus className="w-4 h-4" /> Add Road
          </button>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-[var(--color-border)] bg-[var(--color-card)] rounded-b-xl flex justify-end gap-3">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-[var(--color-text-muted)] hover:text-white transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={edges.length === 0}
            className="px-6 py-2 text-sm font-semibold bg-[var(--color-primary)] text-white rounded-lg hover:brightness-110 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
          >
            Save Network
          </button>
        </div>
      </div>
    </div>
  );
}

/* ──────────────────────────────────────────────
 * Shared TypeScript types for the entire app.
 * ────────────────────────────────────────────── */

/** An edge in the traffic network. */
export interface EdgeData {
  start: number;
  end: number;
  capacity: number;
  free_flow_time: number;
}

/** Successful response from POST /api/solve */
export interface SolveResponse {
  success: true;
  execution_time_ms: number;
  flows: number[];
  edge_congestion: number[];
  edge_travel_time: number[];
  total_system_travel_time: number;
  edges: EdgeData[];
  node_count: number;
  convergence_history: number[];
  flow_history?: number[][];
}

/** Error response from POST /api/solve */
export interface SolveErrorResponse {
  success: false;
  error: string;
}

/** Union discriminated by `success` */
export type ApiResponse = SolveResponse | SolveErrorResponse;

/** Payload we send to POST /api/solve */
export interface SolveRequest {
  solver: SolverId;
  net_supply: number[];
  alpha: number;
  beta: number;
  node_count: number;
  edges: EdgeData[] | null;
}

/** All supported solver identifiers. */
export type SolverId =
  | "gaussian"
  | "lu_decomposition"
  | "jacobi"
  | "gauss_seidel"
  | "sor"
  | "projected_gauss_seidel"
  | "conjugate_gradient";

/** Metadata about a solver displayed in the UI. */
export interface SolverInfo {
  id: SolverId;
  name: string;
  category: "Direct" | "Iterative";
  formula: string;
  description: string;
}

/** Runtime result stored in state after a successful solve. */
export interface SimulationResult {
  solver: SolverId;
  executionTimeMs: number;
  flows: number[];
  edgeCongestion: number[];
  edgeTravelTime: number[];
  totalSystemTravelTime: number;
  edges: EdgeData[];
  nodeCount: number;
  convergenceHistory: number[];
  flowHistory?: number[][];
}

/** Node supply/demand entry for the input form. */
export interface NodeSupply {
  id: number;
  value: number;
}

/** Single solver result in the comparison table. */
export interface CompareEntry {
  solver: string;
  success: boolean;
  execution_time_ms?: number;
  flows?: number[];
  total_system_travel_time?: number;
  error?: string;
}

/** Response from POST /api/compare */
export interface CompareResponse {
  results: CompareEntry[];
}

/** Response from POST /api/matrix */
export interface MatrixResponse {
  matrix_a: number[][];
  vector_b: number[];
  size: number;
  incidence_matrix: number[][];
}

/** Response from POST /api/route */
export interface PathNode {
  node: number;
  edge_index: number | null;
}

export interface Path {
  path: PathNode[];
  time: number;
}

export interface RouteResponse {
  success: boolean;
  paths?: Path[];
  error?: string;
  execution_time_ms?: number;
}

/* ──────────────────────────────────────────────
 * Typed API layer — single source for all
 * backend communication.
 * ────────────────────────────────────────────── */
import axios from "axios";
import type { ApiResponse, CompareResponse, EdgeData, MatrixResponse, RouteResponse, SolverId } from "./types";

const client = axios.create({ baseURL: "/" });

export async function solveRouting(
  solver: SolverId,
  netSupply: number[],
  alpha = 120.0,
  beta = 0.1,
  nodeCount = 6,
  edges?: EdgeData[],
  trackSteps = false
): Promise<ApiResponse> {
  const { data } = await client.post<ApiResponse>("/api/solve", {
    solver,
    net_supply: netSupply,
    alpha,
    beta,
    node_count: nodeCount,
    edges: edges || null,
    track_steps: trackSteps,
  });
  return data;
}

export async function compareAllSolvers(
  netSupply: number[],
  alpha = 120,
  beta = 0.1,
  edges: EdgeData[] | null = null,
): Promise<CompareResponse> {
  const { data } = await client.post<CompareResponse>("/api/compare", {
    net_supply: netSupply,
    alpha,
    beta,
    node_count: netSupply.length,
    edges,
  });
  return data;
}

export async function getMatrix(
  netSupply: number[],
  alpha = 120,
  beta = 0.1,
  edges: EdgeData[] | null = null,
): Promise<MatrixResponse> {
  const { data } = await client.post<MatrixResponse>("/api/matrix", {
    net_supply: netSupply,
    alpha,
    beta,
    node_count: netSupply.length,
    edges,
  });
  return data;
}

export async function getOptimalRoutes(
  solver: SolverId,
  netSupply: number[],
  startNode: number,
  endNode: number,
  topK = 3,
  alpha = 120.0,
  beta = 0.1,
  edges: EdgeData[] | null = null,
): Promise<RouteResponse> {
  const { data } = await client.post<RouteResponse>("/api/route", {
    solver,
    net_supply: netSupply,
    start_node: startNode,
    end_node: endNode,
    top_k: topK,
    alpha,
    beta,
    node_count: netSupply.length,
    edges,
  });
  return data;
}

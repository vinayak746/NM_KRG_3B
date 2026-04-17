"""Smart-city traffic routing model solved with numerical methods.

Model summary:
- Unknown variables are road flows (one unknown per directed edge).
- Node conservation is represented by incidence matrix B.
- To obtain a unique and stable solution we solve:
      (B^T B + alpha * W + beta * I) x = B^T s
  where W is a diagonal weight matrix based on (1 / capacity^2).
- x is solved numerically and projected to x >= 0.
"""

from __future__ import annotations

from dataclasses import dataclass
from typing import Literal

from numerical_methods import (
    gaussian_elimination_partial_pivot,
    gauss_seidel,
    projected_gauss_seidel_nonnegative,
)

SolverName = Literal["gaussian", "gauss_seidel", "projected_gauss_seidel"]


@dataclass(frozen=True)
class Edge:
    start: int
    end: int
    capacity: float
    free_flow_time: float


@dataclass
class RoutingResult:
    flows: list[float]
    edge_congestion: list[float]
    edge_travel_time: list[float]
    total_system_travel_time: float
    coefficient_matrix: list[list[float]]
    rhs_vector: list[float]
    convergence_history: list[float]
    flow_history: list[list[float]] | None


class SmartCityTrafficModel:
    def __init__(self, node_count: int, edges: list[Edge]) -> None:
        if node_count <= 1:
            raise ValueError("node_count must be greater than 1")
        if not edges:
            raise ValueError("At least one edge is required.")
        self.node_count = node_count
        self.edges = edges

        for e in edges:
            if e.start < 0 or e.start >= node_count or e.end < 0 or e.end >= node_count:
                raise ValueError(f"Invalid edge node index: {e}")
            if e.capacity <= 0:
                raise ValueError(f"Edge capacity must be positive: {e}")
            if e.free_flow_time <= 0:
                raise ValueError(f"Edge free_flow_time must be positive: {e}")

    def _incidence_matrix(self) -> list[list[float]]:
        """Return node-edge incidence matrix B (node_count x edge_count)."""
        m = self.node_count
        n = len(self.edges)
        b = [[0.0 for _ in range(n)] for _ in range(m)]

        for j, edge in enumerate(self.edges):
            b[edge.start][j] = 1.0
            b[edge.end][j] = -1.0

        return b

    @staticmethod
    def _transpose(a: list[list[float]]) -> list[list[float]]:
        return [list(col) for col in zip(*a)]

    @staticmethod
    def _matmul(a: list[list[float]], b: list[list[float]]) -> list[list[float]]:
        rows = len(a)
        cols = len(b[0])
        inner = len(b)
        out = [[0.0] * cols for _ in range(rows)]
        for i in range(rows):
            for k in range(inner):
                aik = a[i][k]
                if aik == 0.0:
                    continue
                for j in range(cols):
                    out[i][j] += aik * b[k][j]
        return out

    @staticmethod
    def _matvec(a: list[list[float]], x: list[float]) -> list[float]:
        return [sum(aij * xj for aij, xj in zip(row, x)) for row in a]

    def _regularization_diagonal(self) -> list[float]:
        # Penalize usage of low-capacity roads more strongly.
        return [1.0 / (edge.capacity * edge.capacity) for edge in self.edges]

    def solve(
        self,
        net_supply: list[float],
        alpha: float = 120.0,
        beta: float = 0.1,
        solver: str = "projected_gauss_seidel",
        track_steps: bool = False,
    ) -> RoutingResult:
        """Solve for optimized edge flows.

        net_supply convention:
        - positive value => net traffic injected at node
        - negative value => net traffic removed at node
        - sum(net_supply) must be 0
        """
        if len(net_supply) != self.node_count:
            raise ValueError("net_supply length must match node_count")
        if abs(sum(net_supply)) > 1e-9:
            raise ValueError("sum(net_supply) must be zero for flow conservation")

        b_mat = self._incidence_matrix()
        bt = self._transpose(b_mat)

        # A = B^T B + alpha*W + beta*I
        bt_b = self._matmul(bt, b_mat)
        w_diag = self._regularization_diagonal()
        n = len(self.edges)
        a = [[bt_b[i][j] for j in range(n)] for i in range(n)]
        for i in range(n):
            a[i][i] += alpha * w_diag[i] + beta

        rhs = self._matvec(bt, net_supply)

        from numerical_methods import (
            gaussian_elimination_partial_pivot,
            gauss_seidel,
            projected_gauss_seidel_nonnegative,
            lu_decomposition,
            jacobi_iteration,
            successive_over_relaxation,
            conjugate_gradient,
        )

        solver_lower = solver.lower()
        if solver_lower == "gaussian":
            x, history, step_history = gaussian_elimination_partial_pivot(a, rhs, track_steps=track_steps)
        elif solver_lower == "lu_decomposition":
            x, history, step_history = lu_decomposition(a, rhs, track_steps=track_steps)
        elif solver_lower == "gauss_seidel":
            x, history, step_history = gauss_seidel(a, rhs, track_steps=track_steps)
        elif solver_lower == "projected_gauss_seidel":
            x, history, step_history = projected_gauss_seidel_nonnegative(a, rhs, track_steps=track_steps)
        elif solver_lower == "jacobi":
            x, history, step_history = jacobi_iteration(a, rhs, track_steps=track_steps)
        elif solver_lower == "sor":
            x, history, step_history = successive_over_relaxation(a, rhs, omega=1.5, track_steps=track_steps)
        elif solver_lower == "conjugate_gradient":
            x, history, step_history = conjugate_gradient(a, rhs, track_steps=track_steps)
        else:
            raise ValueError(f"Unsupported solver: {solver}")

        # For physical realism, disallow negative flows.
        flows = [max(0.0, v) for v in x]

        # BPR-like delay model: t = t0 * (1 + 0.15*(v/c)^4)
        edge_congestion = []
        edge_travel_time = []
        total_system_travel_time = 0.0
        for flow, edge in zip(flows, self.edges):
            ratio = flow / edge.capacity
            travel_time = edge.free_flow_time * (1.0 + 0.15 * (ratio**4))
            edge_congestion.append(ratio)
            edge_travel_time.append(travel_time)
            total_system_travel_time += travel_time * flow

        # Post-process back to flow constraints mapping
        
        flow_history = None
        if track_steps:
            flow_history = []
            for step_x in step_history:
                flow_step = self._matvec(b_mat, step_x)
                flow_history.append(flow_step)

        return RoutingResult(
            flows=flows,
            edge_congestion=edge_congestion,
            edge_travel_time=edge_travel_time,
            total_system_travel_time=total_system_travel_time,
            coefficient_matrix=a,
            rhs_vector=rhs,
            convergence_history=history,
            flow_history=flow_history,
        )

    def get_k_shortest_paths(self, start_node: int, end_node: int, edge_travel_times: list[float], k: int = 3) -> list[dict]:
        """Find the top k shortest paths from start_node to end_node based on travel times."""
        adj = {i: [] for i in range(self.node_count)}
        for idx, e in enumerate(self.edges):
            adj[e.start].append((e.end, idx))

        paths = []

        def dfs(current_node, current_path, current_time, visited):
            if current_node == end_node:
                paths.append({"path": list(current_path), "time": current_time})
                return

            for neighbor, edge_idx in adj[current_node]:
                if neighbor not in visited:
                    visited.add(neighbor)
                    current_path.append({"node": neighbor, "edge_index": edge_idx})
                    dfs(neighbor, current_path, current_time + edge_travel_times[edge_idx], visited)
                    current_path.pop()
                    visited.remove(neighbor)

        # Initialize path with the start node
        dfs(start_node, [{"node": start_node, "edge_index": None}], 0.0, {start_node})

        # Sort paths by accumulated travel time
        paths.sort(key=lambda x: x["time"])

        return paths[:k]

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import time

from traffic_routing import SmartCityTrafficModel, Edge

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class EdgeInput(BaseModel):
    start: int
    end: int
    capacity: float
    free_flow_time: float


class SolveRequest(BaseModel):
    solver: str
    net_supply: list[float]
    alpha: float = 120.0
    beta: float = 0.1
    node_count: int = 6
    edges: list[EdgeInput] | None = None  # None => use default network
    track_steps: bool = False


class PathRequest(BaseModel):
    solver: str
    net_supply: list[float]
    start_node: int
    end_node: int
    top_k: int = 3
    alpha: float = 120.0
    beta: float = 0.1
    node_count: int = 6
    edges: list[EdgeInput] | None = None


# Default city network
DEFAULT_EDGES = [
    EdgeInput(start=0, end=1, capacity=600, free_flow_time=3.0),
    EdgeInput(start=0, end=2, capacity=500, free_flow_time=4.0),
    EdgeInput(start=1, end=2, capacity=400, free_flow_time=2.0),
    EdgeInput(start=1, end=3, capacity=550, free_flow_time=3.0),
    EdgeInput(start=2, end=3, capacity=500, free_flow_time=2.5),
    EdgeInput(start=2, end=4, capacity=450, free_flow_time=3.5),
    EdgeInput(start=3, end=4, capacity=600, free_flow_time=2.0),
    EdgeInput(start=3, end=5, capacity=650, free_flow_time=3.0),
    EdgeInput(start=4, end=5, capacity=700, free_flow_time=2.5),
    EdgeInput(start=1, end=4, capacity=350, free_flow_time=4.0),
]


@app.post("/api/solve")
def solve_routing(req: SolveRequest):
    edge_inputs = req.edges if req.edges else DEFAULT_EDGES
    edges = [
        Edge(e.start, e.end, capacity=e.capacity, free_flow_time=e.free_flow_time)
        for e in edge_inputs
    ]

    model = SmartCityTrafficModel(node_count=req.node_count, edges=edges)

    try:
        t0 = time.perf_counter()
        result = model.solve(
            net_supply=req.net_supply,
            alpha=req.alpha,
            beta=req.beta,
            solver=req.solver,
            track_steps=req.track_steps,
        )

        return {
            "success": True,
            "flows": tuple(round(f, 3) for f in result.flows),
            "edge_congestion": tuple(round(c, 3) for c in result.edge_congestion),
            "edge_travel_time": tuple(round(t, 3) for t in result.edge_travel_time),
            "total_system_travel_time": round(result.total_system_travel_time, 3),
            "execution_time_ms": round((time.perf_counter() - t0) * 1000, 3),
            "convergence_history": result.convergence_history,
            "flow_history": result.flow_history,
            "node_count": req.node_count,
            "edges": [
                {
                    "start": e.start,
                    "end": e.end,
                    "capacity": e.capacity,
                    "free_flow_time": e.free_flow_time,
                }
                for e in edge_inputs
            ],
        }
    except Exception as e:
        return {"success": False, "error": str(e)}


@app.post("/api/route")
def get_optimal_routes(req: PathRequest):
    edge_inputs = req.edges if req.edges else DEFAULT_EDGES
    edges = [
        Edge(e.start, e.end, capacity=e.capacity, free_flow_time=e.free_flow_time)
        for e in edge_inputs
    ]

    model = SmartCityTrafficModel(node_count=req.node_count, edges=edges)

    try:
        t0 = time.perf_counter()
        
        # 1. Run the simulation to get the travel times
        result = model.solve(
            net_supply=req.net_supply,
            alpha=req.alpha,
            beta=req.beta,
            solver=req.solver,
            track_steps=False,
        )
        
        # 2. Get shortest paths based on congestion-adjusted wait time
        paths = model.get_k_shortest_paths(
            start_node=req.start_node,
            end_node=req.end_node,
            edge_travel_times=result.edge_travel_time,
            k=req.top_k
        )

        return {
            "success": True,
            "paths": paths,
            "execution_time_ms": round((time.perf_counter() - t0) * 1000, 3)
        }
    except Exception as e:
        return {"success": False, "error": str(e)}


class CompareRequest(BaseModel):
    net_supply: list[float]
    alpha: float = 120.0
    beta: float = 0.1
    node_count: int = 6
    edges: list[EdgeInput] | None = None


ALL_SOLVERS = [
    "gaussian", "lu_decomposition", "jacobi",
    "gauss_seidel", "sor", "projected_gauss_seidel", "conjugate_gradient",
]


@app.post("/api/compare")
def compare_all_solvers(req: CompareRequest):
    """Run all solvers on the same system and compare times + results."""
    edge_inputs = req.edges if req.edges else DEFAULT_EDGES
    edges = [
        Edge(e.start, e.end, capacity=e.capacity, free_flow_time=e.free_flow_time)
        for e in edge_inputs
    ]
    model = SmartCityTrafficModel(node_count=req.node_count, edges=edges)

    results = []
    for solver_name in ALL_SOLVERS:
        try:
            t0 = time.perf_counter()
            result = model.solve(
                net_supply=req.net_supply,
                alpha=req.alpha,
                beta=req.beta,
                solver=solver_name,
            )
            t1 = time.perf_counter()
            results.append({
                "solver": solver_name,
                "success": True,
                "execution_time_ms": (t1 - t0) * 1000,
                "flows": result.flows,
                "total_system_travel_time": result.total_system_travel_time,
            })
        except Exception as e:
            results.append({
                "solver": solver_name,
                "success": False,
                "error": str(e),
            })

    return {"results": results}


class MatrixRequest(BaseModel):
    net_supply: list[float]
    alpha: float = 120.0
    beta: float = 0.1
    node_count: int = 6
    edges: list[EdgeInput] | None = None


@app.post("/api/matrix")
def get_matrix(req: MatrixRequest):
    """Return the coefficient matrix A and RHS vector b for inspection."""
    edge_inputs = req.edges if req.edges else DEFAULT_EDGES
    edges = [
        Edge(e.start, e.end, capacity=e.capacity, free_flow_time=e.free_flow_time)
        for e in edge_inputs
    ]
    model = SmartCityTrafficModel(node_count=req.node_count, edges=edges)

    b_mat = model._incidence_matrix()
    bt = model._transpose(b_mat)
    bt_b = model._matmul(bt, b_mat)
    w_diag = model._regularization_diagonal()
    n = len(edges)
    a = [[bt_b[i][j] for j in range(n)] for i in range(n)]
    for i in range(n):
        a[i][i] += req.alpha * w_diag[i] + req.beta

    rhs = model._matvec(bt, req.net_supply)

    return {
        "matrix_a": a,
        "vector_b": rhs,
        "size": n,
        "incidence_matrix": b_mat,
    }


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("api:app", host="0.0.0.0", port=8000, reload=True)

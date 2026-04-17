# Traffic Routing Simulation for Smart Cities (Numerical Methods)

This mini-project models **traffic routing** as a **linear-system optimization** problem and solves it using classical numerical methods in Python.

## What is implemented

- Traffic network as directed edges (roads)
- Node-flow conservation matrix using incidence matrix `B`
- Optimized routing via linear system:

  \[
  (B^T B + \alpha W + \beta I)x = B^T s
  \]

  where:
  - `x`: road-flow vector (unknowns)
  - `s`: net supply/demand per node
  - `W`: diagonal penalty matrix from inverse capacity
  - `\alpha, \beta`: regularization parameters

- Numerical methods:
  - Gaussian Elimination (partial pivoting)
  - Gauss-Seidel
  - Projected Gauss-Seidel (`x \ge 0`)

## Files

- `main.py` – demo simulation and output
- `traffic_routing.py` – smart city traffic model
- `numerical_methods.py` – linear-system solvers

## Run

From this folder:

```bash
python3 main.py
```

## Notes

- `sum(net_supply)` must be zero for conservation.
- You can tune `alpha` for stronger capacity-based penalization.
- Use solver `"gaussian"`, `"gauss_seidel"`, or `"projected_gauss_seidel"`.

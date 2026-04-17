"""Numerical methods used by the traffic routing simulation.

This module intentionally avoids heavy optimization libraries and solves
linear systems using methods taught in Numerical Methods courses.
"""

from __future__ import annotations


def gaussian_elimination_partial_pivot(a: list[list[float]], b: list[float], track_steps: bool = False) -> tuple[list[float], list[float], list[list[float]]]:
    """Solve Ax = b using Gaussian elimination with partial pivoting."""
    n = len(a)
    if n == 0 or any(len(row) != n for row in a) or len(b) != n:
        raise ValueError("Invalid system dimensions.")

    # Work on copies so inputs are not modified.
    m = [row[:] for row in a]
    rhs = b[:]

    # Forward elimination
    for k in range(n - 1):
        # Pivot selection
        pivot_row = max(range(k, n), key=lambda i: abs(m[i][k]))
        if abs(m[pivot_row][k]) < 1e-14:
            raise ValueError("Singular matrix detected.")
        if pivot_row != k:
            m[k], m[pivot_row] = m[pivot_row], m[k]
            rhs[k], rhs[pivot_row] = rhs[pivot_row], rhs[k]

        # Eliminate
        for i in range(k + 1, n):
            factor = m[i][k] / m[k][k]
            m[i][k] = 0.0
            for j in range(k + 1, n):
                m[i][j] -= factor * m[k][j]
            rhs[i] -= factor * rhs[k]

    if abs(m[n - 1][n - 1]) < 1e-14:
        raise ValueError("Singular matrix detected.")

    # Back substitution
    x = [0.0] * n
    for i in range(n - 1, -1, -1):
        s = sum(m[i][j] * x[j] for j in range(i + 1, n))
        x[i] = (rhs[i] - s) / m[i][i]
    step_history = [x[:]] if track_steps else []
    return x, [], step_history


def gauss_seidel(
    a: list[list[float]],
    b: list[float],
    tol: float = 1e-9,
    max_iter: int = 20_000,
    track_steps: bool = False,
) -> tuple[list[float], list[float], list[list[float]]]:
    """Solve Ax = b using Gauss-Seidel iterations."""
    n = len(a)
    if n == 0 or any(len(row) != n for row in a) or len(b) != n:
        raise ValueError("Invalid system dimensions.")

    history = []
    step_history = []
    x = [0.0] * n
    for _ in range(max_iter):
        prev = x[:]
        if track_steps:
            step_history.append(prev)
            
        for i in range(n):
            diag = a[i][i]
            if abs(diag) < 1e-14:
                raise ValueError("Zero diagonal entry; Gauss-Seidel cannot proceed.")

            sigma_left = sum(a[i][j] * x[j] for j in range(i))
            sigma_right = sum(a[i][j] * prev[j] for j in range(i + 1, n))
            x[i] = (b[i] - sigma_left - sigma_right) / diag

        err = max(abs(xi - pi) for xi, pi in zip(x, prev))
        history.append(err)
        if err < tol:
            if track_steps:
               step_history.append(x[:])
            return x, history, step_history

    raise RuntimeError("Gauss-Seidel did not converge within max_iter.")


def projected_gauss_seidel_nonnegative(
    a: list[list[float]],
    b: list[float],
    tol: float = 1e-9,
    max_iter: int = 20_000,
    track_steps: bool = False,
) -> tuple[list[float], list[float], list[list[float]]]:
    """Solve Ax = b with non-negative constraint x >= 0 via projected GS."""
    n = len(a)
    if n == 0 or any(len(row) != n for row in a) or len(b) != n:
        raise ValueError("Invalid system dimensions.")

    history = []
    step_history = []
    x = [0.0] * n
    for _ in range(max_iter):
        prev = x[:]
        if track_steps:
            step_history.append(prev)
            
        for i in range(n):
            diag = a[i][i]
            if abs(diag) < 1e-14:
                raise ValueError("Zero diagonal entry; projected Gauss-Seidel cannot proceed.")

            sigma_left = sum(a[i][j] * x[j] for j in range(i))
            sigma_right = sum(a[i][j] * prev[j] for j in range(i + 1, n))
            xi = (b[i] - sigma_left - sigma_right) / diag
            x[i] = max(0.0, xi)

        err = max(abs(xi - pi) for xi, pi in zip(x, prev))
        history.append(err)
        if err < tol:
            if track_steps:
               step_history.append(x[:])
            return x, history, step_history

def lu_decomposition(a: list[list[float]], b: list[float], track_steps: bool = False) -> tuple[list[float], list[float], list[list[float]]]:
    """Solve Ax = b using LU Decomposition (Doolittle's method)."""
    n = len(a)
    l = [[0.0] * n for _ in range(n)]
    u = [[0.0] * n for _ in range(n)]
    
    for i in range(n):
        # Upper Triangular
        for k in range(i, n):
            s = sum(l[i][j] * u[j][k] for j in range(i))
            u[i][k] = a[i][k] - s
        
        # Lower Triangular
        for k in range(i, n):
            if i == k:
                l[i][i] = 1.0
            else:
                if abs(u[i][i]) < 1e-14:
                    raise ValueError("Zero pivot in LU. Matrix might not be strongly regular.")
                s = sum(l[k][j] * u[j][i] for j in range(i))
                l[k][i] = (a[k][i] - s) / u[i][i]
                
    # Forward substitution Ly = b
    y = [0.0] * n
    for i in range(n):
        s = sum(l[i][j] * y[j] for j in range(i))
        y[i] = b[i] - s
        
    # Backward substitution Ux = y
    x = [0.0] * n
    for i in range(n - 1, -1, -1):
        s = sum(u[i][j] * x[j] for j in range(i + 1, n))
        x[i] = (y[i] - s) / u[i][i]
        
    step_history = [x[:]] if track_steps else []
    return x, [], step_history

def jacobi_iteration(
    a: list[list[float]], 
    b: list[float], 
    tol: float = 1e-9, 
    max_iter: int = 20_000,
    track_steps: bool = False,
) -> tuple[list[float], list[float], list[list[float]]]:
    """Solve Ax = b using Jacobi iterations."""
    history = []
    step_history = []
    n = len(a)
    x = [0.0] * n
    x_new = [0.0] * n
    
    for _ in range(max_iter):
        if track_steps:
            step_history.append(x[:])
            
        for i in range(n):
            s = sum(a[i][j] * x[j] for j in range(n) if j != i)
            if abs(a[i][i]) < 1e-14:
                 raise ValueError("Zero diagonal entry; Jacobi cannot proceed.")
            x_new[i] = (b[i] - s) / a[i][i]
            
        err = max(abs(x_new[i] - x[i]) for i in range(n))
        history.append(err)
        if err < tol:
            if track_steps:
               step_history.append(x_new[:])
            return x_new, history, step_history
        x = x_new[:]
        
    raise RuntimeError("Jacobi did not converge within max_iter.")

def successive_over_relaxation(
    a: list[list[float]],
    b: list[float],
    omega: float = 1.5,
    tol: float = 1e-9,
    max_iter: int = 20_000,
    track_steps: bool = False,
) -> tuple[list[float], list[float], list[list[float]]]:
    """Solve Ax = b using Successive Over-Relaxation (SOR)."""
    history = []
    step_history = []
    n = len(a)
    x = [0.0] * n
    for _ in range(max_iter):
        prev = x[:]
        if track_steps:
            step_history.append(prev)
            
        err = 0.0
        for i in range(n):
            diag = a[i][i]
            if abs(diag) < 1e-14:
                raise ValueError("Zero diagonal entry; SOR cannot proceed.")

            sigma_left = sum(a[i][j] * x[j] for j in range(i))
            sigma_right = sum(a[i][j] * prev[j] for j in range(i + 1, n))
            
            # standard Gauss-Seidel step
            gs_val = (b[i] - sigma_left - sigma_right) / diag
            # apply relaxation
            x[i] = (1 - omega) * prev[i] + omega * gs_val
            err = max(err, abs(x[i] - prev[i]))
            
        history.append(err)
        if err < tol:
            if track_steps:
               step_history.append(x[:])
            return x, history, step_history

    raise RuntimeError(f"SOR with omega={omega} did not converge.")

def conjugate_gradient(
    a: list[list[float]],
    b: list[float],
    tol: float = 1e-9,
    max_iter: int = 20_000,
    track_steps: bool = False,
) -> tuple[list[float], list[float], list[list[float]]]:
    """Solve Ax = b using Conjugate Gradient method. Matrix A must be SPD."""
    history = []
    step_history = []
    n = len(a)
    x = [0.0] * n
    
    # helper for matvec
    def matvec(mat, vec):
        return [sum(mat[i][j] * vec[j] for j in range(n)) for i in range(n)]
        
    ax = matvec(a, x)
    r = [b[i] - ax[i] for i in range(n)]
    p = r[:]
    
    r_dot_r = sum(ri * ri for ri in r)
    history.append(r_dot_r**0.5)
    
    if r_dot_r < tol**2:
        if track_steps:
            step_history.append(x[:])
        return x, history, step_history
        
    for _ in range(max_iter):
        if track_steps:
            step_history.append(x[:])
            
        Ap = matvec(a, p)
        p_dot_Ap = sum(p[i] * Ap[i] for i in range(n))
        if p_dot_Ap == 0.0:
            break
            
        alpha = r_dot_r / p_dot_Ap
        
        for i in range(n):
            x[i] += alpha * p[i]
            r[i] -= alpha * Ap[i]
            
        r_dot_r_new = sum(ri * ri for ri in r)
        history.append(r_dot_r_new**0.5)
        
        if r_dot_r_new < tol**2:
            if track_steps:
                step_history.append(x[:])
            return x, history, step_history
            
        beta = r_dot_r_new / r_dot_r
        
        for i in range(n):
            p[i] = r[i] + beta * p[i]
            
        r_dot_r = r_dot_r_new
        
    raise RuntimeError("Conjugate Gradient did not converge within max_iter.")

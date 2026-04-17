/* ──────────────────────────────────────────────
 * Solver metadata used across the UI.
 * ────────────────────────────────────────────── */
import type { SolverInfo } from "./types";

export const SOLVERS: SolverInfo[] = [
  {
    id: "gaussian",
    name: "Gaussian Elimination",
    category: "Direct",
    formula: "Ax = b  →  forward elimination + back substitution",
    description:
      "Reduces the augmented matrix [A|b] to upper-triangular form via row operations with partial pivoting, then back-substitutes to find x.",
  },
  {
    id: "lu_decomposition",
    name: "LU Decomposition",
    category: "Direct",
    formula: "A = LU  →  Ly = b,  Ux = y",
    description:
      "Factors A into a lower-triangular L and upper-triangular U (Doolittle's method). Solves two simpler triangular systems instead of one full system.",
  },
  {
    id: "jacobi",
    name: "Jacobi Iteration",
    category: "Iterative",
    formula: "xᵢ⁽ᵏ⁺¹⁾ = (bᵢ − Σⱼ≠ᵢ aᵢⱼ xⱼ⁽ᵏ⁾) / aᵢᵢ",
    description:
      "Isolates each diagonal variable and iterates using only values from the previous step. Convergence requires diagonal dominance.",
  },
  {
    id: "gauss_seidel",
    name: "Gauss-Seidel",
    category: "Iterative",
    formula: "xᵢ⁽ᵏ⁺¹⁾ = (bᵢ − Σⱼ<ᵢ aᵢⱼ xⱼ⁽ᵏ⁺¹⁾ − Σⱼ>ᵢ aᵢⱼ xⱼ⁽ᵏ⁾) / aᵢᵢ",
    description:
      "An improvement over Jacobi that immediately uses newly computed values within the same iteration sweep, often converging faster.",
  },
  {
    id: "sor",
    name: "Successive Over-Relaxation",
    category: "Iterative",
    formula: "xᵢ⁽ᵏ⁺¹⁾ = (1−ω)xᵢ⁽ᵏ⁾ + ω · GS(xᵢ)",
    description:
      "Accelerates Gauss-Seidel by applying a relaxation factor ω ∈ (1, 2). Optimal ω can dramatically reduce iteration count.",
  },
  {
    id: "projected_gauss_seidel",
    name: "Projected Gauss-Seidel",
    category: "Iterative",
    formula: "xᵢ = max(0, GS(xᵢ))  — non-negativity constraint",
    description:
      "Extends Gauss-Seidel with a projection step that clamps each variable to ≥ 0. Essential for physical flows that cannot be negative.",
  },
  {
    id: "conjugate_gradient",
    name: "Conjugate Gradient",
    category: "Iterative",
    formula: "p⁽ᵏ⁺¹⁾ = r⁽ᵏ⁺¹⁾ + βₖ p⁽ᵏ⁾,  αₖ = rᵀr / pᵀAp",
    description:
      "Optimal Krylov-subspace solver for symmetric positive-definite matrices. Converges in at most n iterations and is memory-efficient.",
  },
];

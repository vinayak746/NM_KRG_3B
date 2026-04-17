import numpy as np
import sympy as sp

A = np.array([
    [1, 1, 1, 1],
    [2, -1, 3, 2],
    [3, 2, -1, 1],
    [4, -1, 2, 2]
], dtype=float)

B = np.array([10, 15, 10, 20], dtype=float)

# Augmented matrix
aug = sp.Matrix(np.hstack((A, B.reshape(-1,1))))

print("Augmented Matrix:")
sp.pprint(aug)

# RREF (Gauss-Jordan)
rref_matrix, _ = aug.rref()

print("\nRREF Form:")
sp.pprint(rref_matrix)

# Extract solution
solution = rref_matrix[:, -1]

print("\nSolution using SymPy:")
for i in range(len(solution)):
    print(f"x{i+1} =", solution[i])